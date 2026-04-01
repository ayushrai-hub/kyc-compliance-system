from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime

class PIIEntityBase(BaseModel):
    entity_type: str
    entity_value_masked: Optional[str] = None
    confidence: Optional[str] = None
    start_pos: Optional[int] = None
    end_pos: Optional[int] = None

class PIIEntityRead(PIIEntityBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class AuditLogBase(BaseModel):
    action: str
    status: str
    details: Optional[str] = None

class AuditLogRead(AuditLogBase):
    id: int
    created_at: datetime

    class Config:
        orm_mode = True

class DocumentBase(BaseModel):
    filename: str

class DocumentCreate(DocumentBase):
    pass

class DocumentUpdate(BaseModel):
    status: Optional[str] = None
    document_type: Optional[str] = None
    is_valid: Optional[bool] = None
    expiry_date: Optional[datetime] = None
    text_content: Optional[str] = None

class DocumentRead(DocumentBase):
    id: int
    document_type: Optional[str]
    status: str
    is_valid: bool
    expiry_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    entities: List[PIIEntityRead] = []
    
    class Config:
        orm_mode = True
