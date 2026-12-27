import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

import hmac

import jwt

from app.core.security import hash_password, verify_password
from app.modules.auth.models import (
    AuditLog, ContractorProfile, EngineerProfile, Role, User, UserStatus, WorkerProfile,
)
from app.modules.auth.schemas import ForemanCreateIn, RegisterIn

# Used so a login for an unknown email takes as long as one for a known email.
_DUMMY_HASH = hash_password("not-a-real-password")

_CONFLICT_MESSAGES = {
    "users_email_key": "This email is already registered",
    "engineer_profiles_nec_reg_no_key": "This NEC registration number is already registered",
    "contractor_profiles_pan_vat_no_key": "This PAN/VAT number is already registered",
    "contractor_profiles_license_no_key": "This licence number is already registered",
}


def commit_or_conflict(db: Session, *, flush_only: bool = False) -> None:
    """Commit (or just flush), turning a unique-constraint violation into a clear 409."""
    try:
        db.flush() if flush_only else db.commit()
    except IntegrityError as exc:
        db.rollback()
        name = getattr(getattr(exc.orig, "diag", None), "constraint_name", None)
        raise HTTPException(status.HTTP_409_CONFLICT,
                            _CONFLICT_MESSAGES.get(name, "A record with these details already exists"))


def audit(db: Session, actor_id: uuid.UUID, entity_type: str, entity_id: uuid.UUID,
          action: str, meta: dict | None = None) -> None:
    """Add an audit_logs row to the current transaction (committed with the change itself)."""
    db.add(AuditLog(actor_id=actor_id, entity_type=entity_type, entity_id=entity_id,
                    action=action, metadata_json=meta or {}))


def register_user(db: Session, data: RegisterIn) -> User:
    role = Role(data.role)
    user = User(
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        full_name=data.full_name.strip(),
        phone=data.phone.strip(),
        role=role,
        # Customers need no document check. Engineers/contractors wait for an admin.
        is_verified=(role == Role.CUSTOMER),
    )
    if role == Role.ENGINEER:
        user.engineer = EngineerProfile(
            nec_reg_no=data.nec_reg_no, discipline=data.discipline, category=data.category,
            experience_years=data.experience_years, bio=data.bio)
    elif role == Role.CONTRACTOR:
        user.contractor = ContractorProfile(
            company_name=data.company_name, pan_vat_no=data.pan_vat_no, license_no=data.license_no,
            license_class=data.license_class, car_ins_expiry=data.car_ins_expiry,
            wc_ins_expiry=data.wc_ins_expiry)
    db.add(user)  # user + profile are inserted in ONE transaction
    commit_or_conflict(db)
    return user


def authenticate(db: Session, email: str, password: str) -> User | None:
    user = db.scalar(select(User).where(User.email == email.lower()))
    if user is None:
        verify_password(password, _DUMMY_HASH)
        return None
    return user if verify_password(password, user.password_hash) else None


def account_usable(db: Session, user: User) -> bool:
    """False if the account may not sign in right now."""
    if user.status != UserStatus.ACTIVE:
        return False
    if user.role == Role.FOREMAN:
        worker = user.worker
        if worker is None or not worker.is_active:
            return False
        owner = db.get(User, worker.contractor_id)  # workers die with their contractor's access
        return owner is not None and owner.status == UserStatus.ACTIVE
    return True


def create_foreman(db: Session, contractor: User, data: ForemanCreateIn) -> User:
    user = User(
        email=data.email.lower(),
        password_hash=hash_password(data.password),
        full_name=data.full_name.strip(),
        phone=data.phone.strip(),
        role=Role.FOREMAN,
        is_verified=True,  # accountable to the (already verified) contractor
    )
    user.worker = WorkerProfile(contractor_id=contractor.id, trade_role=data.trade_role.strip())
    db.add(user)
    commit_or_conflict(db, flush_only=True)  # inserts user + worker row; duplicate email -> 409
    audit(db, contractor.id, "user", user.id, "foreman_created", {"trade_role": data.trade_role})
    db.commit()  # worker row, user row and audit entry are saved together
    return user


def list_foremen(db: Session, contractor: User) -> list[User]:
    stmt = (select(User).join(WorkerProfile, WorkerProfile.user_id == User.id)
            .where(WorkerProfile.contractor_id == contractor.id).order_by(User.created_at.desc()))
    return list(db.scalars(stmt).unique())


def set_foreman_active(db: Session, contractor: User, worker_id: uuid.UUID, is_active: bool) -> User:
    worker = db.get(WorkerProfile, worker_id)
    if worker is None or worker.contractor_id != contractor.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Worker not found")  # also hides other contractors' workers
    worker.is_active = is_active
    audit(db, contractor.id, "user", worker_id, "foreman_activated" if is_active else "foreman_deactivated")
    db.commit()
    return worker.user


def change_password(db: Session, user: User, current: str, new: str) -> None:
    if not verify_password(current, user.password_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect")
    user.password_hash = hash_password(new)
    audit(db, user.id, "user", user.id, "password_changed")
    db.commit()

def build_reset_email(db: Session, email: str) -> tuple[str, str] | None:
    """Return (email, token) if this email belongs to an account that may sign in, else None.
    The caller must respond identically either way so emails cannot be probed."""
    user = db.scalar(select(User).where(User.email == email.lower()))
    if user is None or not account_usable(db, user):
        return None
    return user.email, create_reset_token(user.id, user.password_hash)


def reset_password(db: Session, token: str, new_password: str) -> None:
    invalid = HTTPException(status.HTTP_400_BAD_REQUEST, "This reset link is invalid or has expired")
    try:
        payload = decode_token(token, "reset")
        user = db.get(User, uuid.UUID(payload["sub"]))
    except (jwt.PyJWTError, ValueError, KeyError):
        raise invalid
    if user is None or not account_usable(db, user):
        raise invalid
    # Single use: the token only matches the password hash it was issued against.
    if not hmac.compare_digest(payload.get("pwd", ""), password_fingerprint(user.password_hash)):
        raise invalid
    user.password_hash = hash_password(new_password)
    audit(db, user.id, "user", user.id, "password_reset")
    db.commit()