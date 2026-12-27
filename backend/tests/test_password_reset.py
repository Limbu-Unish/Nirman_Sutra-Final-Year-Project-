import time

import jwt
import pytest
from sqlalchemy import select

from app.core import email as mailer
from app.core.config import settings
from app.db.session import SessionLocal
from app.modules.auth.models import AuditLog
from tests.test_auth import CUSTOMER, FOREMAN, approved_contractor, auth, register


@pytest.fixture()
def outbox(monkeypatch):
    sent = []
    monkeypatch.setattr(mailer, "send_email", lambda to, subject, body: sent.append((to, subject, body)))
    return sent


def token_from(outbox) -> str:
    body = outbox[-1][2]
    return body.split("token=")[1].split()[0]


def forgot(client, email):
    return client.post("/auth/forgot-password", json={"email": email})


def test_full_reset_flow_changes_password_and_audits(client, outbox):
    register(client, CUSTOMER)
    assert forgot(client, "ram@test.com").status_code == 202
    assert len(outbox) == 1 and outbox[0][0] == "ram@test.com"
    assert "/reset-password?token=" in outbox[0][2]
    r = client.post("/auth/reset-password", json={"token": token_from(outbox), "new_password": "brandnew123"})
    assert r.status_code == 204
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "password1"}).status_code == 401
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "brandnew123"}).status_code == 200
    with SessionLocal() as db:
        assert "password_reset" in [a.action for a in db.scalars(select(AuditLog))]


def test_unknown_email_gets_same_answer_and_no_email(client, outbox):
    known = forgot(client, "nobody@test.com")
    register(client, CUSTOMER)
    real = forgot(client, "ram@test.com")
    assert known.status_code == real.status_code == 202
    assert known.json() == real.json()
    assert [m[0] for m in outbox] == ["ram@test.com"]  # only the real account was emailed


def test_reset_link_is_single_use(client, outbox):
    register(client, CUSTOMER)
    forgot(client, "ram@test.com")
    tok = token_from(outbox)
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "firstnew123"}).status_code == 204
    again = client.post("/auth/reset-password", json={"token": tok, "new_password": "secondnew123"})
    assert again.status_code == 400
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "firstnew123"}).status_code == 200


def test_link_dies_if_password_changed_another_way(client, outbox):
    t = register(client, CUSTOMER)
    forgot(client, "ram@test.com")
    tok = token_from(outbox)
    client.post("/auth/change-password", json={"current_password": "password1", "new_password": "changed12345"},
                headers=auth(t["access_token"]))
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "attacker1234"}).status_code == 400


def test_expired_and_forged_and_wrong_type_tokens_rejected(client, outbox):
    t = register(client, CUSTOMER)
    uid = t["user"]["id"]
    forgot(client, "ram@test.com")
    real = token_from(outbox)
    fp = jwt.decode(real, settings.JWT_SECRET, algorithms=["HS256"])["pwd"]
    expired = jwt.encode({"sub": uid, "type": "reset", "pwd": fp, "exp": int(time.time()) - 10},
                         settings.JWT_SECRET, algorithm="HS256")
    forged = jwt.encode({"sub": uid, "type": "reset", "pwd": fp, "exp": int(time.time()) + 600},
                        "wrong-secret-wrong-secret-wrong-secret", algorithm="HS256")
    for bad in (expired, forged, t["access_token"], t["refresh_token"], "x" * 40):
        r = client.post("/auth/reset-password", json={"token": bad, "new_password": "brandnew123"})
        assert r.status_code == 400, bad[:20]
        assert r.json()["detail"] == "This reset link is invalid or has expired"


def test_reset_validates_password(client, outbox):
    register(client, CUSTOMER)
    forgot(client, "ram@test.com")
    tok = token_from(outbox)
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "short"}).status_code == 422
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "a" * 73}).status_code == 422


def test_suspended_account_gets_no_email_and_old_link_fails(client, outbox, admin_token):
    t = register(client, CUSTOMER)
    forgot(client, "ram@test.com")
    tok = token_from(outbox)
    client.patch(f"/admin/users/{t['user']['id']}/status", json={"status": "suspended"}, headers=auth(admin_token))
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "brandnew123"}).status_code == 400
    outbox.clear()
    assert forgot(client, "ram@test.com").status_code == 202
    assert outbox == []


def test_worker_can_reset_but_not_after_deactivation(client, outbox, admin_token):
    c = approved_contractor(client, admin_token)
    w = client.post("/auth/foremen", json=FOREMAN, headers=auth(c["access_token"])).json()
    forgot(client, FOREMAN["email"])
    tok = token_from(outbox)
    client.patch(f"/auth/foremen/{w['id']}", json={"is_active": False}, headers=auth(c["access_token"]))
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "brandnew123"}).status_code == 400
    client.patch(f"/auth/foremen/{w['id']}", json={"is_active": True}, headers=auth(c["access_token"]))
    assert client.post("/auth/reset-password", json={"token": tok, "new_password": "brandnew123"}).status_code == 204
    assert client.post("/auth/login", json={"email": FOREMAN["email"], "password": "brandnew123"}).status_code == 200


def test_email_is_case_insensitive(client, outbox):
    register(client, CUSTOMER)
    forgot(client, "RAM@Test.com")
    assert len(outbox) == 1
