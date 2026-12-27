from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import settings

# bcrypt only reads the first 72 bytes, so schemas reject longer passwords.
MAX_PASSWORD_BYTES = 72


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), password_hash.encode())
    except ValueError:
        return False


def _create_token(user_id, role: str, token_type: str, lifetime: timedelta) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "role": role,
        "type": token_type,  # "access" or "refresh": stops one being used as the other
        "iat": now,
        "exp": now + lifetime,
    }
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def create_access_token(user_id, role: str) -> str:
    return _create_token(user_id, role, "access", timedelta(minutes=settings.ACCESS_TOKEN_MINUTES))


def create_refresh_token(user_id, role: str) -> str:
    # Site workers use an offline-first PWA, so their session lasts longer.
    days = settings.REFRESH_TOKEN_DAYS_FOREMAN if role == "foreman" else settings.REFRESH_TOKEN_DAYS
    return _create_token(user_id, role, "refresh", timedelta(days=days))


def decode_token(token: str, expected_type: str) -> dict:
    """Return the payload, or raise jwt.PyJWTError / ValueError if invalid."""
    payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    if payload.get("type") != expected_type:
        raise ValueError("wrong token type")
    return payload
