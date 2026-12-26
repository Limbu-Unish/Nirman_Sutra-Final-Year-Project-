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


settings = Settings()
