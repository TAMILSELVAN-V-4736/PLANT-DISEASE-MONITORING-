from pydantic import BaseModel, ConfigDict, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Auth Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    preferred_language: Optional[str] = "en"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_email: str
    user_id: int
    preferred_language: str

class UserProfile(BaseModel):
    id: int
    email: str
    preferred_language: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Disease & Guidance Schemas
class DiseaseGuidance(BaseModel):
    disease_name: str
    scientific_name: Optional[str] = None
    crop_type: str
    symptoms: str
    symptoms_ta: Optional[str] = None
    possible_causes: Optional[str] = None
    possible_causes_ta: Optional[str] = None
    what_to_do_now: str
    what_to_do_now_ta: Optional[str] = None
    how_to_reduce_risk: str
    how_to_reduce_risk_ta: Optional[str] = None
    prevention: str
    prevention_ta: Optional[str] = None
    management_guidance: str
    management_guidance_ta: Optional[str] = None
    when_to_contact_expert: str
    when_to_contact_expert_ta: Optional[str] = None
    source_name: str
    source_url: str
    verified_at: str

# Inference & Diagnosis Schemas
class AnalysisResponse(BaseModel):
    crop_type: str
    predicted_class: str
    confidence: float
    model_version: str
    status: str  # "Possible disease detected", "No disease detected by the model", "Inconclusive result", "Unsupported image"
    guidance: Optional[DiseaseGuidance] = None
    cautionary_note: str
    diagnosis_id: Optional[int] = None
    is_leaf_detected: bool = True
    alternative_possibilities: List[Dict[str, Any]] = []

class DiagnosisHistoryItem(BaseModel):
    id: int
    crop_type: str
    predicted_class: str
    confidence: float
    model_version: str
    status: str
    growth_stage: Optional[str] = None
    location: Optional[str] = None
    created_at: datetime
    image_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

# Assistant Schemas
class AssistantRequest(BaseModel):
    question: str
    crop_type: Optional[str] = None
    predicted_disease: Optional[str] = None
    language: Optional[str] = "en"

class AssistantResponse(BaseModel):
    answer: str
    context_used: Optional[str] = None
    suggested_followups: List[str] = []
    source_reference: Optional[str] = None
    disclaimer: str
