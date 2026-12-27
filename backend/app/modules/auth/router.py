import uuid

import jwt
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core import email as mailer
from app.core.config import settings
from app.core.security import create_access_token, create_refresh_token, decode_token
from app.db.session import get_db
from app.modules.auth import service
from app.modules.auth.dependencies import get_current_user, require_roles, require_verified
from app.modules.auth.models import NEEDS_VERIFICATION, Role, User, UserStatus
from app.modules.auth.schemas import (
    ChangePasswordIn, ForemanCreateIn, ForemanUpdateIn, LoginIn, RefreshIn, RegisterIn,
    StatusIn, TokenOut, UserOut, VerifyIn,
)

router = APIRouter(prefix="/auth", tags=["auth"])
admin_router = APIRouter(prefix="/admin", tags=["admin"])


def _tokens(user: User) -> TokenOut:
    return TokenOut(
        access_token=create_access_token(user.id, user.role.value),
        refresh_token=create_refresh_token(user.id, user.role.value),
        user=UserOut.model_validate(user),
    )


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    return _tokens(service.register_user(db, data))


@router.post("/login", response_model=TokenOut)
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = service.authenticate(db, data.email, data.password)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")
    if not service.account_usable(db, user):
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            "This account is not active. Contact your administrator or contractor.")
    return _tokens(user)


@router.post("/refresh", response_model=TokenOut)
def refresh(data: RefreshIn, db: Session = Depends(get_db)):
    try:
        payload = decode_token(data.refresh_token, "refresh")
        user = db.get(User, uuid.UUID(payload["sub"]))
    except (jwt.PyJWTError, ValueError, KeyError):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")
    if user is None or not service.account_usable(db, user):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid refresh token")
    return _tokens(user)


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: ChangePasswordIn, user: User = Depends(get_current_user),
                    db: Session = Depends(get_db)):
    service.change_password(db, user, data.current_password, data.new_password)

@router.post("/forgot-password", status_code=status.HTTP_202_ACCEPTED)
def forgot_password(data: ForgotPasswordIn, background: BackgroundTasks, db: Session = Depends(get_db)):
    found = service.build_reset_email(db, data.email)
    if found:
        email, token = found
        link = f"{settings.FRONTEND_URL.rstrip('/')}/reset-password?token={token}"
        background.add_task(mailer.send_password_reset_email, email, link)  # sent after the response
    # Same answer whether or not the email exists, so this cannot be used to find registered emails.
    return {"message": "If that email is registered, a reset link has been sent."}

@router.post("/reset-password", status_code=status.HTTP_204_NO_CONTENT)
def reset_password(data: ResetPasswordIn, db: Session = Depends(get_db)):
    service.reset_password(db, data.token, data.new_password)

# ---- Site workers (role "foreman"): a verified contractor creates and manages their own ----
@router.post("/foremen", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_foreman(
    data: ForemanCreateIn,
    contractor: User = Depends(require_roles(Role.CONTRACTOR)),
    _: User = Depends(require_verified),
    db: Session = Depends(get_db),
):
    return service.create_foreman(db, contractor, data)


@router.get("/foremen", response_model=list[UserOut])
def list_foremen(contractor: User = Depends(require_roles(Role.CONTRACTOR)), db: Session = Depends(get_db)):
    return service.list_foremen(db, contractor)


@router.patch("/foremen/{worker_id}", response_model=UserOut)
def update_foreman(
    worker_id: uuid.UUID,
    data: ForemanUpdateIn,
    contractor: User = Depends(require_roles(Role.CONTRACTOR)),
    db: Session = Depends(get_db),
):
    return service.set_foreman_active(db, contractor, worker_id, data.is_active)


# ---- Admin ----
@admin_router.get("/users", response_model=list[UserOut])
def list_users(
    role: Role | None = None,
    is_verified: bool | None = None,
    status_: UserStatus | None = Query(default=None, alias="status"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    _: User = Depends(require_roles(Role.ADMIN)),
    db: Session = Depends(get_db),
):
    stmt = select(User).order_by(User.created_at.desc()).limit(limit).offset(offset)
    if role:
        stmt = stmt.where(User.role == role)
    if is_verified is not None:
        stmt = stmt.where(User.is_verified == is_verified)
    if status_:
        stmt = stmt.where(User.status == status_)
    return list(db.scalars(stmt).unique())


def _get_user_or_404(db: Session, user_id: uuid.UUID) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user


@admin_router.patch("/users/{user_id}/verify", response_model=UserOut)
def set_verified(
    user_id: uuid.UUID,
    data: VerifyIn,
    admin: User = Depends(require_roles(Role.ADMIN)),
    db: Session = Depends(get_db),
):
    user = _get_user_or_404(db, user_id)
    if user.role not in NEEDS_VERIFICATION:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Only engineers and contractors need verification")
    user.is_verified = data.is_verified
    service.audit(db, admin.id, "user", user.id, "verified" if data.is_verified else "unverified")
    db.commit()
    return user


@admin_router.patch("/users/{user_id}/status", response_model=UserOut)
def set_status(
    user_id: uuid.UUID,
    data: StatusIn,
    admin: User = Depends(require_roles(Role.ADMIN)),
    db: Session = Depends(get_db),
):
    user = _get_user_or_404(db, user_id)
    if user.id == admin.id:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You cannot change your own account status")
    user.status = UserStatus(data.status)
    service.audit(db, admin.id, "user", user.id, "status_changed", {"status": data.status})
    db.commit()
    return user
