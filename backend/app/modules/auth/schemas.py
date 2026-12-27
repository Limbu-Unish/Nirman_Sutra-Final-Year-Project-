import uuid
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.core.security import MAX_PASSWORD_BYTES
from app.modules.auth.models import LicenseClass


def _check_password(value: str) -> str:
    if len(value.encode()) > MAX_PASSWORD_BYTES:
        raise ValueError("Password must be at most 72 bytes")
    return value


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=7, max_length=30)
    # Admin and foreman can never self-register.
    role: Literal["customer", "engineer", "contractor"]

    # Engineer (engineer_profiles)
    nec_reg_no: str | None = Field(default=None, max_length=50)
    discipline: str | None = Field(default=None, max_length=80)
    category: str | None = Field(default=None, max_length=40)
    experience_years: int | None = Field(default=None, ge=0, le=60)
    bio: str | None = None

    # Contractor (contractor_profiles)
    company_name: str | None = Field(default=None, max_length=160)
    pan_vat_no: str | None = Field(default=None, max_length=30)
    license_no: str | None = Field(default=None, max_length=50)
    license_class: LicenseClass | None = None
    car_ins_expiry: date | None = None
    wc_ins_expiry: date | None = None

    _pw = field_validator("password")(_check_password)

    @model_validator(mode="after")
    def role_specific_fields(self):
        if self.role == "engineer":
            need = ["nec_reg_no", "discipline", "category", "experience_years"]
        elif self.role == "contractor":
            need = ["company_name", "pan_vat_no", "license_no", "license_class",
                    "car_ins_expiry", "wc_ins_expiry"]
        else:
            need = []
        missing = [f for f in need if getattr(self, f) in (None, "")]
        if missing:
            raise ValueError(f"Required for {self.role}: {', '.join(missing)}")
        return self


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class RefreshIn(BaseModel):
    refresh_token: str


class ChangePasswordIn(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)

    _pw = field_validator("new_password")(_check_password)

class ForgotPasswordIn(BaseModel):
    email: EmailStr

class ResetPasswordIn(BaseModel):
    token: str = Field(min_length=20, max_length=2000)
    new_password: str = Field(min_length=8)

    _pw = field_validator("new_password")(_check_password)


class ForemanCreateIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=7, max_length=30)
    trade_role: str = Field(min_length=2, max_length=60)  # e.g. Mason, Carpenter, Foreman

    _pw = field_validator("password")(_check_password)


class ForemanUpdateIn(BaseModel):
    is_active: bool


class VerifyIn(BaseModel):
    is_verified: bool


class StatusIn(BaseModel):
    status: Literal["active", "suspended", "deactivated"]


class EngineerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    nec_reg_no: str
    discipline: str
    category: str
    experience_years: int
    bio: str | None
    avg_rating: float


class ContractorOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    company_name: str
    pan_vat_no: str
    license_no: str
    license_class: str
    car_ins_expiry: date
    wc_ins_expiry: date
    avg_rating: float


class WorkerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    contractor_id: uuid.UUID
    trade_role: str
    is_active: bool


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: EmailStr
    phone: str
    full_name: str
    role: str
    is_verified: bool
    status: str
    created_at: datetime
    engineer: EngineerOut | None = None
    contractor: ContractorOut | None = None
    worker: WorkerOut | None = None


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut
