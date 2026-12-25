from pydantic import BaseModel, field_validator
from typing import Any, Optional, List
from datetime import datetime
import uuid

# Base models for reuse
class CustomerBase(BaseModel):
    name: str
    document_type: Optional[str] = None
    document_id: Optional[str] = None
    dv: Optional[str] = None
    person_type: Optional[str] = None
    tax_regime: Optional[str] = None
    fiscal_responsibilities: Optional[List[str]] = None
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country_iso2: Optional[str] = "CO"
    city_dane_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    credit_limit: Optional[float] = None
    price_list_id: Optional[str] = None
    loyalty_points: Optional[int] = 0
    custom_attributes: Optional[dict[str, Any]] = None
    notes: Optional[str] = None
    is_active: bool = True

    @field_validator('name', 'document_type', 'document_id', 'address', mode='before')
    @classmethod
    def to_upper(cls, v):
        if isinstance(v, str):
            return v.upper()
        return v

class CustomerCreate(CustomerBase):
    additional_business_ids: Optional[list[uuid.UUID]] = None

class CustomerUpdate(CustomerBase):
    name: Optional[str] = None

class CustomerResponse(CustomerBase):
    id: uuid.UUID
    business_id: uuid.UUID
    created_at: datetime
    
    class Config:
        from_attributes = True

class SupplierBase(BaseModel):
    company_name: str
    document_type: Optional[str] = None
    document_id: Optional[str] = None
    dv: Optional[str] = None
    person_type: Optional[str] = None
    tax_regime: Optional[str] = None
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    whatsapp: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    country_iso2: Optional[str] = "CO"
    city_dane_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    notes: Optional[str] = None
    is_active: bool = True

    @field_validator('company_name', 'contact_person', 'document_id', mode='before')
    @classmethod
    def to_upper(cls, v):
        if isinstance(v, str):
            return v.upper()
        return v

class SupplierCreate(SupplierBase):
    additional_business_ids: Optional[list[uuid.UUID]] = None

class SupplierUpdate(SupplierBase):
    company_name: Optional[str] = None

class SupplierResponse(SupplierBase):
    id: uuid.UUID
    business_id: uuid.UUID
    created_at: datetime
    
    class Config:
        from_attributes = True
