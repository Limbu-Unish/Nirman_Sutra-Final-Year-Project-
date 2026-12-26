"""Create the first administrator.

Run from the backend/ folder:
    python -m scripts.create_admin admin@nirmansutra.com 'a-strong-password' 'Site Admin' 9800000000
"""
import sys

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.modules.auth.models import Role, User


def main() -> None:
    if len(sys.argv) < 3:
        sys.exit("usage: python -m scripts.create_admin EMAIL PASSWORD [FULL_NAME] [PHONE]")
    email, password = sys.argv[1].lower(), sys.argv[2]
    full_name = sys.argv[3] if len(sys.argv) > 3 else "Administrator"
    phone = sys.argv[4] if len(sys.argv) > 4 else "0000000000"
    if len(password) < 8:
        sys.exit("Password must be at least 8 characters")

    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == email)):
            sys.exit(f"{email} already exists")
        db.add(User(email=email, password_hash=hash_password(password), full_name=full_name,
                    phone=phone, role=Role.ADMIN, is_verified=True))
        db.commit()
    print(f"Admin created: {email}")


if __name__ == "__main__":
    main()
