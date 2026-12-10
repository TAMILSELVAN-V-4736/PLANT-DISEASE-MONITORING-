import os
import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.auth import get_current_user, require_current_user, get_password_hash, verify_password, create_access_token
from app.database.session import get_db
from app.models.models import User, Diagnosis, DiseaseKnowledge
from app.schemas.schemas import (
    UserRegister, UserLogin, Token, UserProfile,
    AnalysisResponse, DiagnosisHistoryItem, DiseaseGuidance,
    AssistantRequest, AssistantResponse
)
from app.services.inference import plant_engine
from app.services.guidance import advisor

router = APIRouter()

# -----------------
# 1. Health & Config Check
# -----------------
@router.get("/health")
def get_health():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "model_version": plant_engine.model_version,
        "model_loaded": plant_engine.is_weights_loaded,
        "inference_engine": plant_engine.active_engine_description,
        "confidence_threshold": plant_engine.confidence_threshold,
        "supported_crops_count": len(plant_engine.get_supported_crops())
    }

@router.get("/crops")
def get_supported_crops():
    return {
        "crops": plant_engine.get_supported_crops(),
        "total_classes": sum(len(v) for v in plant_engine.get_supported_crops().values())
    }

# -----------------
# 2. Authentication Endpoints
# -----------------
@router.post("/auth/register", response_model=Token)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email address already exists")
    
    hashed_pwd = get_password_hash(user_in.password)
    user = User(
        email=user_in.email,
        password_hash=hashed_pwd,
        preferred_language=user_in.preferred_language or "en"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": str(user.id), "email": user.email})
    return Token(
        access_token=token,
        token_type="bearer",
        user_email=user.email,
        user_id=user.id,
        preferred_language=user.preferred_language
    )

@router.post("/auth/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    token = create_access_token({"sub": str(user.id), "email": user.email})
    return Token(
        access_token=token,
        token_type="bearer",
        user_email=user.email,
        user_id=user.id,
        preferred_language=user.preferred_language
    )

@router.get("/auth/me", response_model=UserProfile)
def get_profile(current_user: User = Depends(require_current_user)):
    return current_user

# -----------------
# 3. Plant Disease Inference
# -----------------
@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_crop(
    file: UploadFile = File(...),
    crop_type: str = Form(...),
    growth_stage: Optional[str] = Form(None),
    symptoms: Optional[str] = Form(None),
    location: Optional[str] = Form(None),
    current_user: Optional[User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate crop
    supported_crops = plant_engine.get_supported_crops()
    if crop_type not in supported_crops:
        raise HTTPException(
            status_code=400,
            detail=f"Crop '{crop_type}' is not supported. Supported crops: {', '.join(supported_crops.keys())}"
        )

    # Validate file extension
    original_name = os.path.basename(file.filename or "upload")
    ext = original_name.split(".")[-1].lower() if "." in original_name else ""
    if ext not in ["jpg", "jpeg", "png", "webp"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid image format. Allowed formats: JPG, JPEG, PNG, WebP"
        )

    # Read bytes and check size
    image_bytes = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(image_bytes) > max_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File exceeds maximum upload size limit ({settings.MAX_UPLOAD_SIZE_MB}MB)"
        )

    if len(image_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    # Run actual botanical vision inference
    result = plant_engine.predict(image_bytes, crop_type)

    # If botanical leaf detected and not an unsupported image, fetch verified guidance
    guidance = None
    if result["is_leaf_detected"] and result["status"] != "Unsupported image":
        guidance = advisor.get_guidance(db, result["predicted_class"])

    # Optionally persist diagnosis to database if authenticated or tracked
    diag_id = None
    if current_user:
        # Save image filename locally if upload directory exists
        upload_dir = os.path.join(os.getcwd(), "uploads")
        os.makedirs(upload_dir, exist_ok=True)
        safe_filename = f"{uuid.uuid4().hex}_{original_name}"
        file_path = os.path.join(upload_dir, safe_filename)
        with open(file_path, "wb") as f:
            f.write(image_bytes)

        diag = Diagnosis(
            user_id=current_user.id,
            crop_type=crop_type,
            predicted_class=result["predicted_class"],
            confidence=result["confidence"],
            model_version=result["model_version"],
            status=result["status"],
            image_filename=safe_filename,
            growth_stage=growth_stage,
            symptoms_observed=symptoms,
            location=location
        )
        db.add(diag)
        db.commit()
        db.refresh(diag)
        diag_id = diag.id

    return AnalysisResponse(
        crop_type=crop_type,
        predicted_class=result["predicted_class"],
        confidence=result["confidence"],
        model_version=result["model_version"],
        status=result["status"],
        guidance=guidance,
        cautionary_note=result["cautionary_note"],
        diagnosis_id=diag_id,
        is_leaf_detected=result["is_leaf_detected"],
        alternative_possibilities=result["alternative_possibilities"]
    )

# -----------------
# 4. History Endpoints (Protected)
# -----------------
@router.get("/diagnoses", response_model=List[DiagnosisHistoryItem])
def get_user_diagnoses(current_user: User = Depends(require_current_user), db: Session = Depends(get_db)):
    diagnoses = (
        db.query(Diagnosis)
        .filter(Diagnosis.user_id == current_user.id)
        .order_by(Diagnosis.created_at.desc())
        .all()
    )
    result = []
    for d in diagnoses:
        result.append(DiagnosisHistoryItem(
            id=d.id,
            crop_type=d.crop_type,
            predicted_class=d.predicted_class,
            confidence=d.confidence,
            model_version=d.model_version,
            status=d.status,
            growth_stage=d.growth_stage,
            location=d.location,
            created_at=d.created_at,
            image_url=f"/api/uploads/{d.image_filename}" if d.image_filename else None
        ))
    return result

@router.get("/diagnoses/{diag_id}", response_model=DiagnosisHistoryItem)
def get_diagnosis(diag_id: int, current_user: User = Depends(require_current_user), db: Session = Depends(get_db)):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diag_id, Diagnosis.user_id == current_user.id).first()
    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis record not found")
    return DiagnosisHistoryItem(
        id=diag.id,
        crop_type=diag.crop_type,
        predicted_class=diag.predicted_class,
        confidence=diag.confidence,
        model_version=diag.model_version,
        status=diag.status,
        growth_stage=diag.growth_stage,
        location=diag.location,
        created_at=diag.created_at,
        image_url=f"/api/uploads/{diag.image_filename}" if diag.image_filename else None
    )

@router.delete("/diagnoses/{diag_id}")
def delete_diagnosis(diag_id: int, current_user: User = Depends(require_current_user), db: Session = Depends(get_db)):
    diag = db.query(Diagnosis).filter(Diagnosis.id == diag_id, Diagnosis.user_id == current_user.id).first()
    if not diag:
        raise HTTPException(status_code=404, detail="Diagnosis record not found")
    
    # Clean up file if present
    if diag.image_filename:
        upload_path = os.path.join(os.getcwd(), "uploads", diag.image_filename)
        if os.path.exists(upload_path):
            try:
                os.remove(upload_path)
            except OSError:
                pass

    db.delete(diag)
    db.commit()
    return {"message": "Diagnosis record successfully deleted", "id": diag_id}

# -----------------
# 5. Verified Disease Knowledge Endpoints
# -----------------
@router.get("/diseases/{name}", response_model=DiseaseGuidance)
def get_disease_info(name: str, db: Session = Depends(get_db)):
    guidance = advisor.get_guidance(db, name)
    if not guidance:
        raise HTTPException(status_code=404, detail=f"No verified entry found for disease '{name}'")
    return guidance

# -----------------
# 6. Conversational Agricultural Assistant
# -----------------
@router.post("/assistant", response_model=AssistantResponse)
def ask_assistant(req: AssistantRequest, db: Session = Depends(get_db)):
    result = advisor.answer_query(
        db=db,
        question=req.question,
        crop_type=req.crop_type,
        predicted_disease=req.predicted_disease,
        language=req.language or "en"
    )
    return AssistantResponse(**result)
