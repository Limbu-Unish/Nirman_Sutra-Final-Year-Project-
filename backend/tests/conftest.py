"""Tests run against a REAL PostgreSQL database built from app/db/sql/01_nirmansutra_schema.sql.

One-time setup (never use your real database: its name must end with _test):
    psql postgres -c "CREATE DATABASE nirmansutra_test OWNER nirmansutra_app ENCODING 'UTF8';"
    export TEST_DATABASE_URL='postgresql+psycopg://nirmansutra_app:PASSWORD@localhost:5432/nirmansutra_test'
    pytest
"""
import os
from pathlib import Path

import pytest

TEST_URL = os.environ.get("TEST_DATABASE_URL")

# Must be set before the app is imported.
os.environ["JWT_SECRET"] = "test-secret-test-secret-test-secret-123"
os.environ["DATABASE_URL"] = TEST_URL or "postgresql+psycopg://x:x@localhost/none_test"

import psycopg
from fastapi.testclient import TestClient
from sqlalchemy.engine import make_url

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.main import app
from app.modules.auth.models import Role, User

SQL_DIR = Path(__file__).resolve().parents[1] / "app" / "db" / "sql"


@pytest.fixture(scope="session", autouse=True)
def _database():
    if not TEST_URL:
        pytest.skip("Set TEST_DATABASE_URL to run the database tests")
    url = make_url(TEST_URL)
    assert (url.database or "").endswith("_test"), (
        f"Refusing to run: database '{url.database}' does not end with _test")
    with psycopg.connect(url.set(drivername="postgresql").render_as_string(hide_password=False),
                         autocommit=True) as conn:
        conn.execute((SQL_DIR / "99_drop_all.sql").read_text(encoding="utf-8"))
        conn.execute((SQL_DIR / "01_nirmansutra_schema.sql").read_text(encoding="utf-8"))
        yield conn


@pytest.fixture(autouse=True)
def _clean(_database):
    # TRUNCATE skips row triggers, so it also clears the append-only audit_logs table.
    _database.execute("TRUNCATE users CASCADE")


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def admin_token(client):
    with SessionLocal() as db:
        db.add(User(email="admin@test.com", password_hash=hash_password("adminpass1"),
                    full_name="Admin", phone="9800000000", role=Role.ADMIN, is_verified=True))
        db.commit()
    r = client.post("/auth/login", json={"email": "admin@test.com", "password": "adminpass1"})
    return r.json()["access_token"]
