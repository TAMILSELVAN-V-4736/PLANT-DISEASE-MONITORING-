import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import settings
from app.database.session import engine, Base, SessionLocal
from app.database.init_db import init_db
from app.api.endpoints import router as api_router

# Initialize database schema
Base.metadata.create_all(bind=engine)

# Seed verified knowledge data
with SessionLocal() as db:
    init_db(db)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Thulir (துளிர்) - AI-Powered Crop Disease Detection & Agricultural Advisory Service",
    version="1.0.0"
)

# Configure CORS for Vite React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Upload directory
upload_dir = os.path.join(os.getcwd(), "uploads")
os.makedirs(upload_dir, exist_ok=True)
app.mount("/api/uploads", StaticFiles(directory=upload_dir), name="uploads")

# Include API Router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "tagline": "Healthy Crops. Smarter Farming.",
        "docs_url": "/docs",
        "health_check": f"{settings.API_V1_STR}/health"
    }
