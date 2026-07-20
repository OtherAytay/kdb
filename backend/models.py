import uuid
from sqlalchemy import Column, String, Integer, Float, Boolean, Date, ForeignKey, JSON, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import JSONB, ARRAY
from database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    display_name = Column(String, nullable=True)
    is_admin = Column(Boolean, default=False)

    items = relationship("Item", back_populates="owner")
    brands = relationship("Brand", back_populates="owner")
    fields = relationship("Field", back_populates="owner")
    label_categories = relationship("LabelCategory", back_populates="owner")
    labels = relationship("Label", back_populates="owner")
    groups = relationship("Group", back_populates="owner")
    filter_sets = relationship("FilterSet", back_populates="owner")

class Brand(Base):
    __tablename__ = "brands"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    url = Column(String, nullable=True)
    note = Column(String, nullable=True)
    rating = Column(Integer, nullable=True)
    rating_note = Column(String, nullable=True)

    owner = relationship("User", back_populates="brands")

    __table_args__ = (
        UniqueConstraint('owner_id', 'name', name='uix_user_brand_name'),
    )

class Field(Base):
    __tablename__ = "fields"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False) # property, feature, dimension
    category = Column(String, nullable=False)
    default_field = Column(Boolean, default=False)
    description = Column(String, nullable=True)
    placeholder = Column(String, nullable=True)
    options = Column(ARRAY(String), nullable=True)

    owner = relationship("User", back_populates="fields")

    __table_args__ = (
        UniqueConstraint('owner_id', 'name', 'type', name='uix_user_field_name_type'),
    )

class LabelCategory(Base):
    __tablename__ = "label_categories"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    default_color = Column(String, nullable=True)

    owner = relationship("User", back_populates="label_categories")

    __table_args__ = (
        UniqueConstraint('owner_id', 'name', name='uix_user_label_category_name'),
    )

class Label(Base):
    __tablename__ = "labels"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    color = Column(String, nullable=True)
    category = Column(String, nullable=True)
    exemplar = Column(String, nullable=True)

    owner = relationship("User", back_populates="labels")

    __table_args__ = (
        UniqueConstraint('owner_id', 'name', 'category', name='uix_user_label_name_category'),
    )

class Group(Base):
    __tablename__ = "groups"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    color = Column(String, nullable=True)
    items = Column(ARRAY(String), nullable=True)
    order = Column(ARRAY(String), nullable=True)

    owner = relationship("User", back_populates="groups")

    __table_args__ = (
        UniqueConstraint('owner_id', 'name', name='uix_user_group_name'),
    )

class FilterSet(Base):
    __tablename__ = "filter_sets"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    name = Column(String, nullable=False)
    filters = Column(JSONB, default={})
    is_default = Column(Boolean, default=False)

    owner = relationship("User", back_populates="filter_sets")

    __table_args__ = (
        UniqueConstraint('owner_id', 'name', name='uix_user_filterset_name'),
    )

class Item(Base):
    __tablename__ = "items"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False)
    category = Column(String, nullable=False)
    name = Column(String, nullable=False)
    brand_id = Column(String, ForeignKey("brands.id"), nullable=True)
    url = Column(String, nullable=True)
    image = Column(String, nullable=True)
    price = Column(Float, nullable=True)
    purchase_date = Column(Date, nullable=True)
    wishlist = Column(Integer, nullable=True)
    description = Column(String, nullable=True)
    currency = Column(String, nullable=True)
    rating = Column(Integer, nullable=True)
    rating_note = Column(String, nullable=True)
    manufacturer_size = Column(String, nullable=True)
    manufacturer_color = Column(String, nullable=True)
    user_size = Column(String, nullable=True)
    user_color = Column(String, nullable=True)
    
    labels = Column(ARRAY(String), nullable=True) # array of label ids
    
    properties = Column(JSONB, default={})
    features = Column(JSONB, default={})
    dimensions = Column(JSONB, default={})

    owner = relationship("User", back_populates="items")

class Catalog(Base):
    __tablename__ = "catalogs"
    id = Column(String, primary_key=True, default=generate_uuid, index=True)
    owner_id = Column(String, ForeignKey("users.id"), nullable=False, unique=True)
    assignments = Column(JSONB, default={})

    owner = relationship("User")
