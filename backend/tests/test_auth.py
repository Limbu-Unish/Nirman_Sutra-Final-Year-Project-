import jwt
import pytest
from sqlalchemy import select

from app.core.config import settings
from app.db.session import SessionLocal
from app.modules.auth.models import AuditLog


def auth(token):
    return {"Authorization": f"Bearer {token}"}


CUSTOMER = {"email": "ram@test.com", "password": "password1", "full_name": "Ram Shrestha",
            "phone": "9800000001", "role": "customer"}
ENGINEER = {"email": "sita@test.com", "password": "password1", "full_name": "Sita Rai",
            "phone": "9800000002", "role": "engineer", "nec_reg_no": "NEC-1234",
            "discipline": "Civil", "category": "A", "experience_years": 8}
CONTRACTOR = {"email": "build@test.com", "password": "password1", "full_name": "Hari Thapa",
              "phone": "9800000003", "role": "contractor", "company_name": "Hari Builders Pvt Ltd",
              "pan_vat_no": "PAN-998877", "license_no": "LIC-1001", "license_class": "B",
              "car_ins_expiry": "2027-12-31", "wc_ins_expiry": "2027-12-31"}
FOREMAN = {"email": "mason@test.com", "password": "password1", "full_name": "Mason One",
           "phone": "9800000004", "trade_role": "Mason"}


def register(client, payload):
    r = client.post("/auth/register", json=payload)
    assert r.status_code == 201, r.text
    return r.json()


def approved_contractor(client, admin_token, payload=CONTRACTOR):
    c = register(client, payload)
    r = client.patch(f"/admin/users/{c['user']['id']}/verify", json={"is_verified": True},
                     headers=auth(admin_token))
    assert r.status_code == 200
    return c


# ---------------- registration ----------------
def test_customer_registration(client):
    body = register(client, CUSTOMER)
    u = body["user"]
    assert u["role"] == "customer" and u["is_verified"] is True and u["status"] == "active"
    assert u["engineer"] is None and u["contractor"] is None and u["worker"] is None
    assert "password" not in str(u).lower()
    assert body["access_token"] and body["refresh_token"]


def test_engineer_registration_creates_profile_and_is_unverified(client):
    u = register(client, ENGINEER)["user"]
    assert u["is_verified"] is False
    assert u["engineer"]["nec_reg_no"] == "NEC-1234" and u["engineer"]["experience_years"] == 8


def test_contractor_registration_creates_profile_and_is_unverified(client):
    u = register(client, CONTRACTOR)["user"]
    assert u["is_verified"] is False
    assert u["contractor"]["company_name"] == "Hari Builders Pvt Ltd"
    assert u["contractor"]["license_class"] == "B"


@pytest.mark.parametrize("payload,missing", [
    (ENGINEER, "nec_reg_no"), (ENGINEER, "discipline"), (ENGINEER, "experience_years"),
    (CONTRACTOR, "pan_vat_no"), (CONTRACTOR, "license_no"), (CONTRACTOR, "car_ins_expiry"),
])
def test_role_specific_fields_required(client, payload, missing):
    bad = {k: v for k, v in payload.items() if k != missing}
    r = client.post("/auth/register", json=bad)
    assert r.status_code == 422 and missing in r.text


def test_cannot_self_register_as_admin_or_foreman(client):
    for role in ("admin", "foreman"):
        assert client.post("/auth/register", json={**CUSTOMER, "role": role}).status_code == 422


def test_invalid_license_class_and_short_password(client):
    assert client.post("/auth/register", json={**CONTRACTOR, "license_class": "Z"}).status_code == 422
    assert client.post("/auth/register", json={**CUSTOMER, "password": "short"}).status_code == 422


def test_duplicates_are_conflicts_with_clear_messages(client):
    register(client, ENGINEER)
    r = client.post("/auth/register", json={**ENGINEER, "email": "SITA@test.com"})  # case-insensitive
    assert r.status_code == 409 and "email" in r.json()["detail"].lower()
    r = client.post("/auth/register", json={**ENGINEER, "email": "other@test.com"})
    assert r.status_code == 409 and "NEC" in r.json()["detail"]
    register(client, CONTRACTOR)
    r = client.post("/auth/register", json={**CONTRACTOR, "email": "c2@test.com", "license_no": "LIC-2"})
    assert r.status_code == 409 and "PAN" in r.json()["detail"]
    r = client.post("/auth/register", json={**CONTRACTOR, "email": "c3@test.com", "pan_vat_no": "PAN-2"})
    assert r.status_code == 409 and "licence" in r.json()["detail"].lower()


def test_failed_registration_leaves_no_half_created_user(client):
    register(client, ENGINEER)
    client.post("/auth/register", json={**ENGINEER, "email": "other@test.com"})  # NEC duplicate
    r = client.post("/auth/login", json={"email": "other@test.com", "password": "password1"})
    assert r.status_code == 401  # the user row was rolled back with the profile


# ---------------- login, me, refresh ----------------
def test_login_success_and_failure(client):
    register(client, CUSTOMER)
    ok = client.post("/auth/login", json={"email": "RAM@test.com", "password": "password1"})
    assert ok.status_code == 200
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "wrongpass"}).status_code == 401
    assert client.post("/auth/login", json={"email": "nobody@test.com", "password": "password1"}).status_code == 401


def test_me_requires_valid_access_token_and_returns_profile(client):
    assert client.get("/auth/me").status_code == 401
    assert client.get("/auth/me", headers=auth("garbage")).status_code == 401
    tokens = register(client, ENGINEER)
    r = client.get("/auth/me", headers=auth(tokens["access_token"]))
    assert r.status_code == 200 and r.json()["engineer"]["discipline"] == "Civil"


def test_token_types_are_not_interchangeable(client):
    t = register(client, CUSTOMER)
    assert client.get("/auth/me", headers=auth(t["refresh_token"])).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": t["access_token"]}).status_code == 401
    ok = client.post("/auth/refresh", json={"refresh_token": t["refresh_token"]})
    assert ok.status_code == 200 and ok.json()["access_token"]


def test_forged_token_with_other_secret_is_rejected(client):
    t = register(client, CUSTOMER)
    fake = jwt.encode({"sub": t["user"]["id"], "role": "admin", "type": "access", "exp": 9999999999},
                      "wrong-secret-wrong-secret-wrong-secret-1", algorithm="HS256")
    assert client.get("/auth/me", headers=auth(fake)).status_code == 401


def test_role_comes_from_database_not_token(client):
    t = register(client, CUSTOMER)
    forged = jwt.encode({"sub": t["user"]["id"], "role": "admin", "type": "access", "exp": 9999999999},
                        settings.JWT_SECRET, algorithm="HS256")  # valid signature, lying role claim
    assert client.get("/admin/users", headers=auth(forged)).status_code == 403


# ---------------- workers (foreman) ----------------
def test_foreman_lifecycle(client, admin_token):
    customer = register(client, CUSTOMER)
    assert client.post("/auth/foremen", json=FOREMAN, headers=auth(customer["access_token"])).status_code == 403

    pending = register(client, CONTRACTOR)  # not yet verified
    assert client.post("/auth/foremen", json=FOREMAN, headers=auth(pending["access_token"])).status_code == 403

    client.patch(f"/admin/users/{pending['user']['id']}/verify", json={"is_verified": True},
                 headers=auth(admin_token))
    c_headers = auth(pending["access_token"])
    created = client.post("/auth/foremen", json=FOREMAN, headers=c_headers)
    assert created.status_code == 201
    f = created.json()
    assert f["role"] == "foreman" and f["worker"]["trade_role"] == "Mason"
    assert f["worker"]["contractor_id"] == pending["user"]["id"]

    login = client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"})
    assert login.status_code == 200 and login.json()["user"]["worker"]["is_active"] is True
    f_headers = auth(login.json()["access_token"])
    assert client.get("/auth/me", headers=f_headers).json()["role"] == "foreman"
    # a worker cannot create workers or list them
    assert client.post("/auth/foremen", json={**FOREMAN, "email": "x@test.com"}, headers=f_headers).status_code == 403
    assert client.get("/auth/foremen", headers=f_headers).status_code == 403
    assert len(client.get("/auth/foremen", headers=c_headers).json()) == 1


def test_foreman_duplicate_email_conflict(client, admin_token):
    c = approved_contractor(client, admin_token)
    h = auth(c["access_token"])
    assert client.post("/auth/foremen", json=FOREMAN, headers=h).status_code == 201
    assert client.post("/auth/foremen", json=FOREMAN, headers=h).status_code == 409


def test_contractors_only_see_and_manage_their_own_workers(client, admin_token):
    c1 = approved_contractor(client, admin_token)
    c2 = approved_contractor(client, admin_token, {
        **CONTRACTOR, "email": "second@test.com", "pan_vat_no": "PAN-2", "license_no": "LIC-2"})
    w = client.post("/auth/foremen", json=FOREMAN, headers=auth(c1["access_token"])).json()
    assert client.get("/auth/foremen", headers=auth(c2["access_token"])).json() == []
    r = client.patch(f"/auth/foremen/{w['id']}", json={"is_active": False}, headers=auth(c2["access_token"]))
    assert r.status_code == 404  # other contractor's worker is invisible


def test_deactivated_worker_is_locked_out_immediately(client, admin_token):
    c = approved_contractor(client, admin_token)
    c_h = auth(c["access_token"])
    w = client.post("/auth/foremen", json=FOREMAN, headers=c_h).json()
    tokens = client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"}).json()
    r = client.patch(f"/auth/foremen/{w['id']}", json={"is_active": False}, headers=c_h)
    assert r.status_code == 200 and r.json()["worker"]["is_active"] is False
    assert client.get("/auth/me", headers=auth(tokens["access_token"])).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]}).status_code == 401
    assert client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"}).status_code == 403
    # re-activating restores access
    client.patch(f"/auth/foremen/{w['id']}", json={"is_active": True}, headers=c_h)
    assert client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"}).status_code == 200


def test_suspending_a_contractor_blocks_their_workers(client, admin_token):
    c = approved_contractor(client, admin_token)
    client.post("/auth/foremen", json=FOREMAN, headers=auth(c["access_token"]))
    tokens = client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"}).json()
    client.patch(f"/admin/users/{c['user']['id']}/status", json={"status": "suspended"}, headers=auth(admin_token))
    assert client.get("/auth/me", headers=auth(tokens["access_token"])).status_code == 401
    assert client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"}).status_code == 403


def test_worker_refresh_token_lasts_longer(client, admin_token):
    c = approved_contractor(client, admin_token)
    client.post("/auth/foremen", json=FOREMAN, headers=auth(c["access_token"]))
    w = client.post("/auth/login", json={"email": "mason@test.com", "password": "password1"}).json()

    def days(t):
        p = jwt.decode(t, settings.JWT_SECRET, algorithms=["HS256"])
        return round((p["exp"] - p["iat"]) / 86400)

    assert days(w["refresh_token"]) == 30
    assert days(c["refresh_token"]) == 7


# ---------------- password, admin ----------------
def test_change_password(client):
    t = register(client, CUSTOMER)
    h = auth(t["access_token"])
    assert client.post("/auth/change-password", json={"current_password": "nope12345", "new_password": "newpassword1"}, headers=h).status_code == 400
    assert client.post("/auth/change-password", json={"current_password": "password1", "new_password": "newpassword1"}, headers=h).status_code == 204
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "password1"}).status_code == 401
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "newpassword1"}).status_code == 200


def test_admin_endpoints_are_admin_only(client, admin_token):
    customer = register(client, CUSTOMER)
    assert client.get("/admin/users", headers=auth(customer["access_token"])).status_code == 403
    assert client.get("/admin/users").status_code == 401
    users = client.get("/admin/users", headers=auth(admin_token))
    assert users.status_code == 200 and len(users.json()) == 2
    only_eng = client.get("/admin/users?role=engineer", headers=auth(admin_token)).json()
    assert only_eng == []
    register(client, ENGINEER)
    pending = client.get("/admin/users?role=engineer&is_verified=false", headers=auth(admin_token)).json()
    assert len(pending) == 1 and pending[0]["engineer"]["nec_reg_no"] == "NEC-1234"


def test_verification_only_for_engineer_and_contractor(client, admin_token):
    customer = register(client, CUSTOMER)
    r = client.patch(f"/admin/users/{customer['user']['id']}/verify", json={"is_verified": True}, headers=auth(admin_token))
    assert r.status_code == 400
    assert client.patch("/admin/users/00000000-0000-0000-0000-000000000000/verify",
                        json={"is_verified": True}, headers=auth(admin_token)).status_code == 404


def test_pending_engineer_blocked_until_verified(client, admin_token):
    from app.modules.auth.dependencies import require_verified  # the guard other modules will use
    from app.modules.auth.models import User
    t = register(client, ENGINEER)
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == "sita@test.com"))
        with pytest.raises(Exception):
            require_verified(user)
    client.patch(f"/admin/users/{t['user']['id']}/verify", json={"is_verified": True}, headers=auth(admin_token))
    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == "sita@test.com"))
        assert require_verified(user) is user


def test_suspended_user_locked_out_immediately(client, admin_token):
    t = register(client, CUSTOMER)
    client.patch(f"/admin/users/{t['user']['id']}/status", json={"status": "suspended"}, headers=auth(admin_token))
    assert client.get("/auth/me", headers=auth(t["access_token"])).status_code == 401
    assert client.post("/auth/login", json={"email": "ram@test.com", "password": "password1"}).status_code == 403
    assert client.post("/auth/refresh", json={"refresh_token": t["refresh_token"]}).status_code == 401


def test_admin_cannot_change_own_status(client, admin_token):
    me = client.get("/auth/me", headers=auth(admin_token)).json()
    r = client.patch(f"/admin/users/{me['id']}/status", json={"status": "deactivated"}, headers=auth(admin_token))
    assert r.status_code == 400


def test_sensitive_actions_are_written_to_audit_log(client, admin_token):
    c = approved_contractor(client, admin_token)
    client.post("/auth/foremen", json=FOREMAN, headers=auth(c["access_token"]))
    client.post("/auth/change-password", json={"current_password": "password1", "new_password": "newpassword1"},
                headers=auth(c["access_token"]))
    with SessionLocal() as db:
        actions = sorted(a.action for a in db.scalars(select(AuditLog)))
    assert actions == ["foreman_created", "password_changed", "verified"]
