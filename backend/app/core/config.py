from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/nirmansutra"
    JWT_SECRET: str  # no default on purpose: the app must not start without it
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_MINUTES: int = 60
    REFRESH_TOKEN_DAYS: int = 7
    REFRESH_TOKEN_DAYS_FOREMAN: int = 30
    CORS_ORIGINS: list[str] = ["http://localhost:3000"]

    # Password reset. The emailed link points at the Next.js app.
    FRONTEND_URL: str = "http://localhost:3000"
    RESET_TOKEN_MINUTES: int = 30
    # Email. With SMTP_HOST empty, emails are printed to the server log instead (development only).
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = "NirmanSutra <no-reply@nirmansutra.local>"
    SMTP_STARTTLS: bool = True
settings = Settings()
