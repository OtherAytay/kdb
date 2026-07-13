import os
import asyncio
from pymongo import MongoClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Import models from the parent directory
import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import models
from database import Base

# Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://<username>:<password>@cluster.mongodb.net/kink_db")
POSTGRES_URI = os.getenv("DATABASE_URL", "postgresql://kdb_user:kdb_password@postgres:5432/kdb_db")
if POSTGRES_URI.startswith("postgresql+asyncpg://"):
    POSTGRES_URI = POSTGRES_URI.replace("postgresql+asyncpg://", "postgresql://")

def migrate():
    print("Starting migration...")
    
    # 1. Connect to PostgreSQL
    print(f"Connecting to PostgreSQL...")
    pg_engine = create_engine(POSTGRES_URI)
    Base.metadata.create_all(bind=pg_engine)
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=pg_engine)
    pg_db = SessionLocal()
    
    try:
        # Get the new Postgres user you just created
        pg_user = pg_db.query(models.User).first()
        if not pg_user:
            print("Error: No Postgres user found. Please register an account in the UI first.")
            return
        
        target_owner_id = pg_user.id
        print(f"Mapping all Mongo data to Postgres User: {pg_user.email} (ID: {target_owner_id})")

        # 2. Connect to MongoDB
        print(f"Connecting to MongoDB...")
        mongo_client = MongoClient(MONGO_URI)
        mongo_db = mongo_client.get_database("kink_db")
        
        # Helper to safely migrate a collection
        def migrate_collection(mongo_collection_name, pg_model, mapping_func):
            print(f"Migrating {mongo_collection_name}...")
            mongo_docs = list(mongo_db[mongo_collection_name].find())
            for doc in mongo_docs:
                m_id = str(doc.get("_id"))
                if not pg_db.query(pg_model).filter_by(id=m_id).first():
                    new_record = mapping_func(m_id, doc)
                    if new_record:
                        pg_db.add(new_record)
            pg_db.commit()
            print(f"Migrated {len(mongo_docs)} {mongo_collection_name}.")

        # Fields
        def map_field(m_id, doc):
            return models.Field(
                id=m_id, owner_id=target_owner_id, name=doc.get("name"), type=doc.get("type"),
                category=doc.get("category"), default_field=doc.get("default_field", False),
                description=doc.get("description", ""), placeholder=doc.get("placeholder", ""),
                options=doc.get("options", [])
            )
        migrate_collection("fields", models.Field, map_field)

        # Brands
        def map_brand(m_id, doc):
            return models.Brand(
                id=m_id, owner_id=target_owner_id, name=doc.get("name"), url=doc.get("url"),
                note=doc.get("note"), rating=doc.get("rating"), rating_note=doc.get("rating_note")
            )
        migrate_collection("brands", models.Brand, map_brand)

        # Label Categories
        def map_label_category(m_id, doc):
            return models.LabelCategory(
                id=m_id, owner_id=target_owner_id, name=doc.get("name"),
                description=doc.get("description"), default_color=doc.get("default_color")
            )
        migrate_collection("label_categories", models.LabelCategory, map_label_category)

        # Labels
        def map_label(m_id, doc):
            return models.Label(
                id=m_id, owner_id=target_owner_id, name=doc.get("name"), description=doc.get("description"),
                color=doc.get("color"), category=str(doc.get("category")) if doc.get("category") else None,
                exemplar=doc.get("exemplar")
            )
        migrate_collection("labels", models.Label, map_label)

        # Groups
        def map_group(m_id, doc):
            return models.Group(
                id=m_id, owner_id=target_owner_id, name=doc.get("name"), description=doc.get("description"),
                color=doc.get("color"), items=[str(i) for i in doc.get("items", [])],
                order=[str(o) for o in doc.get("order", [])]
            )
        migrate_collection("groups", models.Group, map_group)

        # Catalog
        print("Migrating Catalog...")
        # Clear out any auto-generated empty catalogs that the frontend might have created
        pg_db.query(models.Catalog).filter_by(owner_id=target_owner_id).delete()
        
        mongo_catalog = list(mongo_db["catalog"].find())
        for doc in mongo_catalog:
            m_id = str(doc.get("_id"))
            assignments = {k: str(v) for k, v in doc.items() if k != "_id" and k != "owner_id"}
            if not pg_db.query(models.Catalog).filter_by(id=m_id).first():
                pg_db.add(models.Catalog(id=m_id, owner_id=target_owner_id, assignments=assignments))
        pg_db.commit()
        print(f"Migrated {len(mongo_catalog)} catalogs.")

        # Items
        def map_item(m_id, doc):
            properties = {k.replace('property_', ''): v for k, v in doc.items() if k.startswith('property_')}
            features = {k.replace('feature_', ''): v for k, v in doc.items() if k.startswith('feature_')}
            dimensions = {k.replace('dimension_', ''): v for k, v in doc.items() if k.startswith('dimension_')}
            
            return models.Item(
                id=m_id, owner_id=target_owner_id, category=doc.get("category"), name=doc.get("name"),
                brand_id=str(doc.get("brand_id")) if doc.get("brand_id") else None, url=doc.get("url"),
                image=doc.get("image"), price=doc.get("price"), purchase_date=doc.get("purchase_date"),
                wishlist=doc.get("wishlist"), description=doc.get("description"), currency=doc.get("currency"),
                rating=doc.get("rating"), rating_note=doc.get("rating_note"),
                manufacturer_size=doc.get("manufacturer_size"), manufacturer_color=doc.get("manufacturer_color"),
                user_size=doc.get("user_size"), user_color=doc.get("user_color"),
                labels=[str(l) for l in doc.get("labels", [])],
                properties=properties, features=features, dimensions=dimensions
            )
        migrate_collection("items", models.Item, map_item)

        print("Migration complete! All data has been successfully ported over to Postgres.")
        
    except Exception as e:
        print(f"An error occurred: {e}")
        pg_db.rollback()
    finally:
        pg_db.close()
        mongo_client.close()

if __name__ == "__main__":
    migrate()
