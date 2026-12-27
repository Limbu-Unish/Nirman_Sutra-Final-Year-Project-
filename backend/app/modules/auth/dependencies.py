import uuid

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_token
from app.db.session import get_db
from app.modules.auth.models import NEEDS_VERIFICATION, Role, User
from app.modules.auth.service import account_usable

bearer = HTTPBearer(auto_error=False)

_UNAUTHORIZED = HTTPException(
    status.HTTP_401_UNAUTHORIZED,
    "Not authenticated",
    headers={"WWW-Authenticate": "Bearer"},
)


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    if creds is None:
        raise _UNAUTHORIZED
    try:
        payload = decode_token(creds.credentials, "access")
        user_id = uuid.UUID(payload["sub"])
    except (jwt.PyJWTError, ValueError, KeyError):
        raise _UNAUTHORIZED
    user = db.get(User, user_id)
    # Role and status are read from the database on every request, never trusted from the token.
    if user is None or not account_usable(db, user):
        raise _UNAUTHORIZED
    return user


def require_roles(*roles: Role):
    allowed = set(roles)

    def checker(user: User = Depends(get_current_user)) -> User:
        if user.role not in allowed:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "You do not have access to this resource")
        return user

    return checker


def require_verified(user: User = Depends(get_current_user)) -> User:
    """Engineers and contractors must be approved by an admin first."""
    if user.role in NEEDS_VERIFICATION and not user.is_verified:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Your account is awaiting admin verification")
    return user
