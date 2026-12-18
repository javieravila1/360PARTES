from typing import Optional, Dict, Any
from pydantic import BaseModel, EmailStr
import uuid
from datetime import datetime
from app.infrastructure.database.models.business_user import BusinessRole

class BusinessBase(BaseModel):
    name: str
    logo: Optional[str] = None
    document_id: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    city: Optional[str] = None
    department: Optional[str] = None
    country: Optional[str] = None
    description: Optional[str] = None
    currency: str = "COP"
    country_iso2: Optional[str] = "CO"
    city_dane_code: Optional[str] = None
    postal_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    formatted_address: Optional[str] = None
    coverage_radius_km: Optional[float] = None
    opening_hours: Optional[Dict[str, Any]] = None
    settings: Optional[Dict[str, Any]] = None

class BusinessCreate(BusinessBase):
    pass

class BusinessUpdate(BusinessBase):
    name: Optional[str] = None

class BusinessResponse(BusinessBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class BusinessWithRoleResponse(BaseModel):
    business: BusinessResponse
    role: BusinessRole

    class Config:
        from_attributes = True

