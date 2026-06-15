from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    api_key: str = "sk-afd09115b60c4243b5a5cbe59c8d2900"
    model_name: str = "deepseek-v4-flash"
    base_url: str = "https://api.deepseek.com/v1"
    chroma_db_path: str = "./data/chroma"
    log_level: str = "INFO"
    
    model_config = SettingsConfigDict(env_file=".env")


settings = Settings()