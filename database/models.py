from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from .connection import Base

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, index=True)
    document_type = Column(String, index=True, nullable=True) # e.g. AADHAAR, PAN, PASSPORT
    text_content = Column(Text, nullable=True)
    status = Column(String, default="UPLOADED") # UPLOADED, PROCESSING, COMPLETED, FAILED, REJECTED
    is_valid = Column(Boolean, default=False)
    expiry_date = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    entities = relationship("PIIEntity", back_populates="document", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="document", cascade="all, delete-orphan")


class PIIEntity(Base):
    __tablename__ = "pii_entities"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"))
    entity_type = Column(String, index=True) # e.g. IN_PAN, IN_AADHAAR, PERSON, DATE_TIME
    entity_value_masked = Column(String, nullable=True) # Storing masked value for compliance
    start_pos = Column(Integer, nullable=True)
    end_pos = Column(Integer, nullable=True)
    confidence = Column(String, nullable=True) # String cast of float or float column
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="entities")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=True)
    action = Column(String, index=True) # UPLOAD, PROCESSING, DETECTION, CLASSIFICATION, MANUAL_OVERRIDE
    status = Column(String, index=True) # SUCCESS, FAILURE, INFO
    details = Column(Text, nullable=True) # JSON dump of additional context
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="audit_logs")
