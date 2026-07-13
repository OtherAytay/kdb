import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://kdb_user:kdb_password@localhost:5432/kdb_db")

# If using asyncpg in docker-compose, we need a sync driver for simple setup or use async sqlalchemy
# We'll stick to a synchronous psycopg2-binary approach for simplicity here unless we need heavy async.
# The URL in docker-compose is postgresql+asyncpg://... so let's adjust it to standard postgresql://
if SQLALCHEMY_DATABASE_URL.startswith("postgresql+asyncpg://"):
    SQLALCHEMY_DATABASE_URL = SQLALCHEMY_DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
