from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import array
from sqlalchemy.exc import IntegrityError
from datetime import timedelta
from typing import List

import models, schemas, auth, database

# Create the database tables automatically (for a simple setup)
# In production, alembic migrations should be used instead.
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="KDB Backend API")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- AUTH ROUTES ---

@app.post("/api/auth/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    
    # Set the first registered user as admin
    user_count = db.query(models.User).count()
    is_admin = user_count == 0

    new_user = models.User(
        email=user.email,
        password_hash=hashed_password,
        display_name=user.display_name,
        is_admin=is_admin
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/api/auth/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.id}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/me", response_model=schemas.User)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# --- ITEM ROUTES ---

@app.get("/api/items", response_model=List[schemas.Item])
def get_items(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Item).filter(models.Item.owner_id == current_user.id).all()

@app.post("/api/items", response_model=schemas.Item)
def create_item(item: schemas.ItemCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # exclude_none so JSONB columns keep their DB-level defaults ({}) rather than being set to NULL
    db_item = models.Item(**item.model_dump(exclude_none=True), owner_id=current_user.id)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

@app.get("/api/fields", response_model=List[schemas.Field])
def get_fields(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Field).filter(models.Field.owner_id == current_user.id).all()

@app.post("/api/fields", response_model=schemas.Field)
def create_field(field: schemas.FieldCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_field = models.Field(**field.model_dump(), owner_id=current_user.id)
    db.add(db_field)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A field with this name and type already exists.")
    db.refresh(db_field)
    return db_field

@app.put("/api/items/{item_id}", response_model=schemas.Item)
def update_item(item_id: str, item: schemas.ItemCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_item = db.query(models.Item).filter(models.Item.id == item_id, models.Item.owner_id == current_user.id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    # exclude_unset so omitted optional fields don't overwrite stored data
    for var, value in item.model_dump(exclude_unset=True).items():
        setattr(db_item, var, value)
    db.commit()
    db.refresh(db_item)
    return db_item

@app.delete("/api/items/{item_id}")
def delete_item(item_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_item = db.query(models.Item).filter(models.Item.id == item_id, models.Item.owner_id == current_user.id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(db_item)
    db.commit()
    return {"message": "Item deleted"}

@app.delete("/api/items")
def bulk_delete_items(
    ids: List[str] = Query(..., description="List of item IDs to delete"),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Delete multiple items in a single database transaction."""
    deleted = db.query(models.Item).filter(
        models.Item.id.in_(ids),
        models.Item.owner_id == current_user.id
    ).all()
    for item in deleted:
        db.delete(item)
    db.commit()
    return {"deletedCount": len(deleted)}

@app.post("/api/items/bulk_label_patch")
def bulk_label_patch(
    patch: schemas.BulkLabelPatch,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Add/remove label IDs from multiple items in a single round-trip.

    Uses Python-level array manipulation (safe for all Postgres versions)
    since SQLAlchemy ARRAY concatenation syntax varies.
    """
    items = db.query(models.Item).filter(
        models.Item.id.in_(patch.item_ids),
        models.Item.owner_id == current_user.id
    ).all()

    from sqlalchemy.orm.attributes import flag_modified
    for item in items:
        current_labels = list(item.labels or [])
        # Add new labels (union — no duplicates)
        for label_id in patch.add_label_ids:
            if label_id not in current_labels:
                current_labels.append(label_id)
        # Remove labels
        if patch.remove_label_ids:
            current_labels = [lid for lid in current_labels if lid not in patch.remove_label_ids]
        item.labels = current_labels
        flag_modified(item, "labels")

    db.commit()
    return {"updatedCount": len(items)}

@app.put("/api/fields/{field_id}", response_model=schemas.Field)
def update_field(field_id: str, field: schemas.FieldCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_field = db.query(models.Field).filter(models.Field.id == field_id, models.Field.owner_id == current_user.id).first()
    if not db_field:
        raise HTTPException(status_code=404, detail="Field not found")
    for var, value in field.model_dump(exclude_unset=True).items():
        setattr(db_field, var, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A field with this name and type already exists.")
    db.refresh(db_field)
    return db_field

@app.delete("/api/fields/{field_id}")
def delete_field(field_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_field = db.query(models.Field).filter(models.Field.id == field_id, models.Field.owner_id == current_user.id).first()
    if not db_field:
        raise HTTPException(status_code=404, detail="Field not found")
    db.delete(db_field)
    db.commit()
    return {"message": "Field deleted"}

# --- BRANDS ---
@app.get("/api/brands", response_model=List[schemas.Brand])
def get_brands(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Brand).filter(models.Brand.owner_id == current_user.id).all()

@app.post("/api/brands", response_model=schemas.Brand)
def create_brand(brand: schemas.BrandCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_brand = models.Brand(**brand.model_dump(exclude_none=True), owner_id=current_user.id)
    db.add(db_brand)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A brand with this name already exists.")
    db.refresh(db_brand)
    return db_brand

@app.put("/api/brands/{brand_id}", response_model=schemas.Brand)
def update_brand(brand_id: str, brand: schemas.BrandCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_brand = db.query(models.Brand).filter(models.Brand.id == brand_id, models.Brand.owner_id == current_user.id).first()
    if not db_brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    for var, value in brand.model_dump(exclude_unset=True).items():
        setattr(db_brand, var, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A brand with this name already exists.")
    db.refresh(db_brand)
    return db_brand

@app.delete("/api/brands/{brand_id}")
def delete_brand(brand_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_brand = db.query(models.Brand).filter(models.Brand.id == brand_id, models.Brand.owner_id == current_user.id).first()
    if not db_brand:
        raise HTTPException(status_code=404, detail="Brand not found")
    db.delete(db_brand)
    db.commit()
    return {"message": "Brand deleted"}

# --- GROUPS ---
@app.get("/api/groups", response_model=List[schemas.Group])
def get_groups(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Group).filter(models.Group.owner_id == current_user.id).all()

@app.post("/api/groups", response_model=schemas.Group)
def create_group(group: schemas.GroupCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_group = models.Group(**group.model_dump(exclude_none=True), owner_id=current_user.id)
    db.add(db_group)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A group with this name already exists.")
    db.refresh(db_group)
    return db_group

@app.put("/api/groups/{group_id}", response_model=schemas.Group)
def update_group(group_id: str, group: schemas.GroupCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_group = db.query(models.Group).filter(models.Group.id == group_id, models.Group.owner_id == current_user.id).first()
    if not db_group:
        raise HTTPException(status_code=404, detail="Group not found")
    for var, value in group.model_dump(exclude_unset=True).items():
        setattr(db_group, var, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A group with this name already exists.")
    db.refresh(db_group)
    return db_group

@app.delete("/api/groups/{group_id}")
def delete_group(group_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_group = db.query(models.Group).filter(models.Group.id == group_id, models.Group.owner_id == current_user.id).first()
    if not db_group:
        raise HTTPException(status_code=404, detail="Group not found")
    db.delete(db_group)
    db.commit()
    return {"message": "Group deleted"}

@app.post("/api/groups/bulk_member_patch")
def bulk_group_member_patch(
    patch: schemas.BulkGroupMemberPatch,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    """Add/remove item IDs from multiple groups in a single round-trip."""
    groups = db.query(models.Group).filter(
        models.Group.id.in_(patch.group_ids),
        models.Group.owner_id == current_user.id
    ).all()

    from sqlalchemy.orm.attributes import flag_modified
    for group in groups:
        current_items = list(group.items or [])
        for item_id in patch.add_item_ids:
            if item_id not in current_items:
                current_items.append(item_id)
        if patch.remove_item_ids:
            current_items = [iid for iid in current_items if iid not in patch.remove_item_ids]
        group.items = current_items
        flag_modified(group, "items")

    db.commit()
    return {"updatedCount": len(groups)}

# --- LABELS ---
@app.get("/api/labels", response_model=List[schemas.Label])
def get_labels(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Label).filter(models.Label.owner_id == current_user.id).all()

@app.post("/api/labels", response_model=schemas.Label)
def create_label(label: schemas.LabelCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_label = models.Label(**label.model_dump(exclude_none=True), owner_id=current_user.id)
    db.add(db_label)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A label with this name already exists in this category.")
    db.refresh(db_label)
    return db_label

@app.put("/api/labels/{label_id}", response_model=schemas.Label)
def update_label(label_id: str, label: schemas.LabelCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_label = db.query(models.Label).filter(models.Label.id == label_id, models.Label.owner_id == current_user.id).first()
    if not db_label:
        raise HTTPException(status_code=404, detail="Label not found")
    for var, value in label.model_dump(exclude_unset=True).items():
        setattr(db_label, var, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A label with this name already exists in this category.")
    db.refresh(db_label)
    return db_label

@app.delete("/api/labels/{label_id}")
def delete_label(label_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_label = db.query(models.Label).filter(models.Label.id == label_id, models.Label.owner_id == current_user.id).first()
    if not db_label:
        raise HTTPException(status_code=404, detail="Label not found")
    db.delete(db_label)
    db.commit()
    return {"message": "Label deleted"}

# --- LABEL CATEGORIES ---
@app.get("/api/label_categories", response_model=List[schemas.LabelCategory])
def get_label_categories(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.LabelCategory).filter(models.LabelCategory.owner_id == current_user.id).all()

@app.post("/api/label_categories", response_model=schemas.LabelCategory)
def create_label_category(label_category: schemas.LabelCategoryCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_label_category = models.LabelCategory(**label_category.model_dump(exclude_none=True), owner_id=current_user.id)
    db.add(db_label_category)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A label category with this name already exists.")
    db.refresh(db_label_category)
    return db_label_category

@app.put("/api/label_categories/{category_id}", response_model=schemas.LabelCategory)
def update_label_category(category_id: str, label_category: schemas.LabelCategoryCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_label_category = db.query(models.LabelCategory).filter(models.LabelCategory.id == category_id, models.LabelCategory.owner_id == current_user.id).first()
    if not db_label_category:
        raise HTTPException(status_code=404, detail="Label category not found")
    for var, value in label_category.model_dump(exclude_unset=True).items():
        setattr(db_label_category, var, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A label category with this name already exists.")
    db.refresh(db_label_category)
    return db_label_category

@app.delete("/api/label_categories/{category_id}")
def delete_label_category(
    category_id: str,
    cascade: str = "none",
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db_label_category = db.query(models.LabelCategory).filter(models.LabelCategory.id == category_id, models.LabelCategory.owner_id == current_user.id).first()
    if not db_label_category:
        raise HTTPException(status_code=404, detail="Label category not found")
    
    # Handle child labels according to cascade option
    child_labels = db.query(models.Label).filter(models.Label.category == category_id, models.Label.owner_id == current_user.id).all()
    if cascade == "delete":
        for label in child_labels:
            db.delete(label)
    elif cascade == "ungroup":
        for label in child_labels:
            label.category = None
    # else: "none" — leave labels as-is (may cause FK constraint issues if DB enforces it)
    
    db.delete(db_label_category)
    db.commit()
    return {"message": "Label category deleted"}

# --- FILTER SETS ---
@app.get("/api/filter_sets", response_model=List[schemas.FilterSet])
def get_filter_sets(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.FilterSet).filter(models.FilterSet.owner_id == current_user.id).all()

@app.post("/api/filter_sets", response_model=schemas.FilterSet)
def create_filter_set(filter_set: schemas.FilterSetCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if filter_set.is_default:
        db.query(models.FilterSet).filter(models.FilterSet.owner_id == current_user.id).update({"is_default": False})
        
    db_filter_set = models.FilterSet(**filter_set.model_dump(exclude_none=True), owner_id=current_user.id)
    db.add(db_filter_set)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A filter set with this name already exists.")
    db.refresh(db_filter_set)
    return db_filter_set

@app.put("/api/filter_sets/{filter_set_id}", response_model=schemas.FilterSet)
def update_filter_set(filter_set_id: str, filter_set: schemas.FilterSetCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_filter_set = db.query(models.FilterSet).filter(models.FilterSet.id == filter_set_id, models.FilterSet.owner_id == current_user.id).first()
    if not db_filter_set:
        raise HTTPException(status_code=404, detail="Filter set not found")
        
    if filter_set.is_default:
        db.query(models.FilterSet).filter(models.FilterSet.owner_id == current_user.id).update({"is_default": False})
        
    for var, value in filter_set.model_dump(exclude_unset=True).items():
        setattr(db_filter_set, var, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="A filter set with this name already exists.")
    db.refresh(db_filter_set)
    return db_filter_set

@app.delete("/api/filter_sets/{filter_set_id}")
def delete_filter_set(filter_set_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_filter_set = db.query(models.FilterSet).filter(models.FilterSet.id == filter_set_id, models.FilterSet.owner_id == current_user.id).first()
    if not db_filter_set:
        raise HTTPException(status_code=404, detail="Filter set not found")
    db.delete(db_filter_set)
    db.commit()
    return {"message": "Filter set deleted"}

# --- CATALOG ---
@app.get("/api/catalog")
def get_catalog(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    catalog = db.query(models.Catalog).filter(models.Catalog.owner_id == current_user.id).first()
    if not catalog:
        # Return empty dict so frontend treats it as falsy and triggers createCatalog
        return {}
    res = {"_id": catalog.id}
    res.update(catalog.assignments)
    return res

@app.post("/api/catalog")
def create_catalog(assignments: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    catalog = models.Catalog(owner_id=current_user.id, assignments=assignments)
    db.add(catalog)
    db.commit()
    db.refresh(catalog)
    res = {"_id": catalog.id}
    res.update(catalog.assignments)
    return res

@app.put("/api/catalog/{catalog_id}")
def update_catalog(catalog_id: str, assignments: dict, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    catalog = db.query(models.Catalog).filter(models.Catalog.id == catalog_id, models.Catalog.owner_id == current_user.id).first()
    if not catalog:
        raise HTTPException(status_code=404, detail="Catalog not found")
    
    # Merge assignments
    from sqlalchemy.orm.attributes import flag_modified
    for k, v in assignments.items():
        if v is None:
            catalog.assignments.pop(k, None)
        else:
            catalog.assignments[k] = v
    flag_modified(catalog, "assignments")
    db.commit()
    res = {"_id": catalog.id}
    res.update(catalog.assignments)
    return res

# --- EXPORT / IMPORT ---

def require_admin(current_user: models.User = Depends(auth.get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return current_user

@app.get("/api/export")
def export_data(db: Session = Depends(database.get_db), _admin=Depends(require_admin)):
    def to_dict(model_instance):
        return {c.name: getattr(model_instance, c.name) for c in model_instance.__table__.columns}
    
    return {
        "users": [to_dict(x) for x in db.query(models.User).all()],
        "brands": [to_dict(x) for x in db.query(models.Brand).all()],
        "fields": [to_dict(x) for x in db.query(models.Field).all()],
        "label_categories": [to_dict(x) for x in db.query(models.LabelCategory).all()],
        "labels": [to_dict(x) for x in db.query(models.Label).all()],
        "groups": [to_dict(x) for x in db.query(models.Group).all()],
        "items": [to_dict(x) for x in db.query(models.Item).all()],
        "catalogs": [to_dict(x) for x in db.query(models.Catalog).all()],
        "filter_sets": [to_dict(x) for x in db.query(models.FilterSet).all()],
    }

@app.post("/api/import")
def import_data(data: dict, db: Session = Depends(database.get_db), _admin=Depends(require_admin)):
    # Delete all data
    db.query(models.Item).delete()
    db.query(models.Brand).delete()
    db.query(models.Group).delete()
    db.query(models.Label).delete()
    db.query(models.LabelCategory).delete()
    db.query(models.Field).delete()
    db.query(models.Catalog).delete()
    db.query(models.FilterSet).delete()
    db.query(models.User).delete()
    
    # Insert new data
    for user in data.get("users", []):
        db.add(models.User(**user))
    for brand in data.get("brands", []):
        db.add(models.Brand(**brand))
    for field in data.get("fields", []):
        db.add(models.Field(**field))
    for cat in data.get("label_categories", []):
        db.add(models.LabelCategory(**cat))
    for label in data.get("labels", []):
        db.add(models.Label(**label))
    for group in data.get("groups", []):
        db.add(models.Group(**group))
    for item in data.get("items", []):
        # Date strings need conversion to date object if we just unpacked
        # FastAPI handles conversion during request parsing, but dict payload bypasses it for Items
        if "purchase_date" in item and isinstance(item["purchase_date"], str):
            from datetime import datetime
            try:
                item["purchase_date"] = datetime.strptime(item["purchase_date"], "%Y-%m-%d").date()
            except ValueError:
                item["purchase_date"] = None
        db.add(models.Item(**item))
    for catalog in data.get("catalogs", []):
        db.add(models.Catalog(**catalog))
    for filter_set in data.get("filter_sets", []):
        db.add(models.FilterSet(**filter_set))
        
    db.commit()
    return {"message": "Data imported successfully"}

# --- ADMIN ROUTES ---

@app.get("/api/admin/users", response_model=List[schemas.User])
def admin_get_users(db: Session = Depends(database.get_db), _admin=Depends(require_admin)):
    return db.query(models.User).all()

@app.put("/api/admin/users/{user_id}", response_model=schemas.User)
def admin_update_user(user_id: str, user_update: schemas.UserUpdate, db: Session = Depends(database.get_db), _admin=Depends(require_admin)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_update.display_name is not None:
        db_user.display_name = user_update.display_name
    if user_update.is_admin is not None:
        db_user.is_admin = user_update.is_admin
        
    db.commit()
    db.refresh(db_user)
    return db_user

@app.delete("/api/admin/users/{user_id}")
def admin_delete_user(user_id: str, db: Session = Depends(database.get_db), _admin=Depends(require_admin)):
    db_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.query(models.Item).filter(models.Item.owner_id == user_id).delete()
    db.query(models.Brand).filter(models.Brand.owner_id == user_id).delete()
    db.query(models.Group).filter(models.Group.owner_id == user_id).delete()
    db.query(models.Label).filter(models.Label.owner_id == user_id).delete()
    db.query(models.LabelCategory).filter(models.LabelCategory.owner_id == user_id).delete()
    db.query(models.Field).filter(models.Field.owner_id == user_id).delete()
    db.query(models.Catalog).filter(models.Catalog.owner_id == user_id).delete()
    db.query(models.FilterSet).filter(models.FilterSet.owner_id == user_id).delete()
    
    db.delete(db_user)
    db.commit()
    return {"message": "User deleted"}
