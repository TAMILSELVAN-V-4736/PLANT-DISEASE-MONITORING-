from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database.session import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    preferred_language = Column(String(10), default="en")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    diagnoses = relationship("Diagnosis", back_populates="user", cascade="all, delete-orphan")

class Diagnosis(Base):
    __tablename__ = "diagnoses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    crop_type = Column(String(50), nullable=False)
    predicted_class = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    model_version = Column(String(50), default="MobileNetV3-Plant-v1.0")
    status = Column(String(50), nullable=False)  # "Possible disease detected", "No disease detected by the model", "Inconclusive result", "Unsupported image"
    image_filename = Column(String(255), nullable=True)
    growth_stage = Column(String(50), nullable=True)
    symptoms_observed = Column(Text, nullable=True)
    location = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="diagnoses")

class DiseaseKnowledge(Base):
    __tablename__ = "disease_knowledge"

    id = Column(Integer, primary_key=True, index=True)
    disease_name = Column(String(100), unique=True, index=True, nullable=False)
    scientific_name = Column(String(100), nullable=True)
    crop_type = Column(String(50), nullable=False)
    symptoms = Column(Text, nullable=False)
    symptoms_ta = Column(Text, nullable=True)
    possible_causes = Column(Text, nullable=True)
    possible_causes_ta = Column(Text, nullable=True)
    what_to_do_now = Column(Text, nullable=False)
    what_to_do_now_ta = Column(Text, nullable=True)
    how_to_reduce_risk = Column(Text, nullable=False)
    how_to_reduce_risk_ta = Column(Text, nullable=True)
    prevention = Column(Text, nullable=False)
    prevention_ta = Column(Text, nullable=True)
    management_guidance = Column(Text, nullable=False)
    management_guidance_ta = Column(Text, nullable=True)
    when_to_contact_expert = Column(Text, nullable=False)
    when_to_contact_expert_ta = Column(Text, nullable=True)
    source_name = Column(String(255), nullable=False)
    source_url = Column(String(255), nullable=False)
    verified_at = Column(String(50), nullable=False)
