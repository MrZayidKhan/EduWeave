from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "EduWeave"
    # SQLite keeps the first-run experience zero-config. Set DATABASE_URL to
    # PostgreSQL in production or when running against a shared database.
    database_url: str = "sqlite:///./eduweave.db"
    jwt_secret: str = "local-development-only-change-me"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


@lru_cache
def get_settings() -> Settings:
    return Settings()
