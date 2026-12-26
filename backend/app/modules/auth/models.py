"""SQLAlchemy models for the tables the auth module touches.

They map onto the tables created by 01_nirmansutra_schema.sql / Alembic revision 0001.
SQLAlchemy never creates or alters these tables (create_type=False): the SQL file is the
source of truth for the schema.
"""
import uuid
from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum

from sqlalchemy import (
    Boolean, Date, DateTime, ForeignKey, Numeric, SmallInteger, String, Text, Uuid, func, text,
)
from sqlalchemy.dialects.postgresql import ENUM as PgEnum, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Role(StrEnum):
    CUSTOMER = "customer"
    ENGINEER = "engineer"
    CONTRACTOR = "contractor"
    FOREMAN = "foreman"  # site worker; has a worker_profiles row
    ADMIN = "admin"


class UserStatus(StrEnum):
    ACTIVE = "active"
    SUSPENDED = "suspended"
    DEACTIVATED = "deactivated"


class LicenseClass(StrEnum):
    A = "A"
    B = "B"
    C = "C"
    D = "D"


# Engineers and contractors must be verified by an admin before business actions.
NEEDS_VERIFICATION = {Role.ENGINEER, Role.CONTRACTOR}


def pg_enum(py_enum: type[StrEnum], name: str) -> PgEnum:
    return PgEnum(py_enum, name=name, create_type=False, values_callable=lambda e: [m.value for m in e])


class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4,
                                          server_default=text("gen_random_uuid()"))
    email: Mapped[str] = mapped_column(String(255), unique=True)
    phone: Mapped[str] = mapped_column(String(30))
    password_hash: Mapped[str] = mapped_column(String(255))
    full_name: Mapped[str] = mapped_column(String(120))
    role: Mapped[Role] = mapped_column(pg_enum(Role, "user_role"))
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, server_default=text("false"))
    status: Mapped[UserStatus] = mapped_column(pg_enum(UserStatus, "user_status"),
                                               default=UserStatus.ACTIVE, server_default=text("'active'"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    # Joined eager loading: the profile always comes back with the user in one query.
    engineer: Mapped["EngineerProfile | None"] = relationship(
        back_populates="user", uselist=False, lazy="joined", cascade="all, delete-orphan")
    contractor: Mapped["ContractorProfile | None"] = relationship(
        back_populates="user", uselist=False, lazy="joined", cascade="all, delete-orphan")
    worker: Mapped["WorkerProfile | None"] = relationship(
        back_populates="user", uselist=False, lazy="joined", cascade="all, delete-orphan")


class EngineerProfile(Base):
    __tablename__ = "engineer_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    nec_reg_no: Mapped[str] = mapped_column(String(50), unique=True)
    discipline: Mapped[str] = mapped_column(String(80))
    category: Mapped[str] = mapped_column(String(40))
    experience_years: Mapped[int] = mapped_column(SmallInteger)
    bio: Mapped[str | None] = mapped_column(Text)
    avg_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0, server_default=text("0"))

    user: Mapped[User] = relationship(back_populates="engineer")


class ContractorProfile(Base):
    __tablename__ = "contractor_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    company_name: Mapped[str] = mapped_column(String(160))
    pan_vat_no: Mapped[str] = mapped_column(String(30), unique=True)
    license_no: Mapped[str] = mapped_column(String(50), unique=True)
    license_class: Mapped[LicenseClass] = mapped_column(pg_enum(LicenseClass, "license_class"))
    car_ins_expiry: Mapped[date] = mapped_column(Date)
    wc_ins_expiry: Mapped[date] = mapped_column(Date)
    avg_rating: Mapped[Decimal] = mapped_column(Numeric(3, 2), default=0, server_default=text("0"))

    user: Mapped[User] = relationship(back_populates="contractor")


class WorkerProfile(Base):
    __tablename__ = "worker_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    contractor_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("contractor_profiles.user_id", ondelete="RESTRICT"))
    trade_role: Mapped[str] = mapped_column(String(60))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, server_default=text("true"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    user: Mapped[User] = relationship(back_populates="worker")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4,
                                          server_default=text("gen_random_uuid()"))
    actor_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"))
    entity_type: Mapped[str] = mapped_column(String(60))
    entity_id: Mapped[uuid.UUID] = mapped_column(Uuid)
    action: Mapped[str] = mapped_column(String(60))
    metadata_json: Mapped[dict] = mapped_column(JSONB, default=dict, server_default=text("'{}'::jsonb"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
