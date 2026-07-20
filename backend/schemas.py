from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import date

class UserBase(BaseModel):
    email: EmailStr
    display_name: Optional[str] = None
    is_admin: Optional[bool] = False

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    is_admin: Optional[bool] = None

class User(UserBase):
    id: str
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class ItemBase(BaseModel):
    category: str
    name: str
    brand_id: Optional[str] = None
    url: Optional[str] = None
    image: Optional[str] = None
    price: Optional[float] = None
    purchase_date: Optional[date] = None
    wishlist: Optional[int] = None
    description: Optional[str] = None
    currency: Optional[str] = None
    rating: Optional[int] = None
    rating_note: Optional[str] = None
    manufacturer_size: Optional[str] = None
    manufacturer_color: Optional[str] = None
    user_size: Optional[str] = None
    user_color: Optional[str] = None
    labels: Optional[List[str]] = []
    properties: Optional[Dict[str, Any]] = {}
    features: Optional[Dict[str, Any]] = {}
    dimensions: Optional[Dict[str, Any]] = {}

class ItemCreate(ItemBase):
    pass

class Item(ItemBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

class FieldBase(BaseModel):
    name: str
    type: str
    category: str
    default_field: Optional[bool] = False
    description: Optional[str] = None
    placeholder: Optional[str] = None
    options: Optional[List[str]] = None

class FieldCreate(FieldBase):
    pass

class Field(FieldBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

class BrandBase(BaseModel):
    name: str
    url: Optional[str] = None
    note: Optional[str] = None
    rating: Optional[int] = None
    rating_note: Optional[str] = None

class BrandCreate(BrandBase):
    pass

class Brand(BrandBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

class GroupBase(BaseModel):
    name: str
    description: Optional[str] = None
    color: Optional[str] = None
    items: Optional[List[str]] = []
    order: Optional[List[str]] = []

class GroupCreate(GroupBase):
    pass

class Group(GroupBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

class LabelCategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    default_color: Optional[str] = None

class LabelCategoryCreate(LabelCategoryBase):
    pass

class LabelCategory(LabelCategoryBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

class LabelBase(BaseModel):
    name: str
    description: Optional[str] = None
    color: Optional[str] = None
    category: Optional[str] = None
    exemplar: Optional[str] = None

class LabelCreate(LabelBase):
    pass

class Label(LabelBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

class FilterSetBase(BaseModel):
    name: str
    filters: Optional[Dict[str, Any]] = {}
    is_default: Optional[bool] = False

class FilterSetCreate(FilterSetBase):
    pass

class FilterSet(FilterSetBase):
    id: str
    owner_id: str
    class Config:
        from_attributes = True

# --- BULK OPERATION SCHEMAS ---

class BulkLabelPatch(BaseModel):
    """Patch the labels array on multiple items in one request."""
    item_ids: List[str]
    add_label_ids: List[str] = []
    remove_label_ids: List[str] = []

class BulkGroupMemberPatch(BaseModel):
    """Patch the items array on multiple groups in one request."""
    group_ids: List[str]
    add_item_ids: List[str] = []
    remove_item_ids: List[str] = []
