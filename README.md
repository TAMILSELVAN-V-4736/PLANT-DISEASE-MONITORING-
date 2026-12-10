# AgriScan AI — Healthy Crops. Smarter Farming. 🌱

AgriScan AI is a full-stack, AI-powered agricultural technology platform designed to help Indian farmers, students, and agricultural extension workers diagnose crop diseases early and obtain verified, research-backed management advice from **ICAR** and **TNAU**.

## 🌾 Supported Crops
- **Tomato** (*Early Blight, Late Blight, Healthy*)
- **Rice** (*Bacterial Leaf Blight, Blast, Healthy*)
- **Chilli** (*Leaf Curl Virus, Anthracnose Dieback, Healthy*)
- **Potato** (*Early Blight, Late Blight, Healthy*)
- **Cotton** (*Bacterial Blight / Black Arm, Healthy*)

---

## 🚀 Quick Start Guide

### 1. Backend Setup (FastAPI + Python 3.14)
```bash
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
- API Docs & Swagger UI: `http://localhost:8000/docs`
- Health Endpoint: `http://localhost:8000/api/health`

### 2. Frontend Setup (React 19 + TypeScript + Vite + Tailwind CSS)
```bash
cd frontend
npm install
npm run dev
```
- Web Application: `http://localhost:5173`

---

## 🧪 Running Automated Tests
```bash
cd backend
python -m pytest tests/test_api.py
```

---

## 🌐 Features
- **Modern Agritech SaaS UI**: Forest green (`#166534`), bright emerald (`#22C55E`), warm surface tones (`#F7F9F4`), rounded cards, and responsive layouts.
- **Bilingual Interface**: Full English and Tamil (`தமிழ்`) translations with proper Unicode and localized advisories.
- **Botanical Leaf Validation**: Screen out non-foliar objects before running inference.
- **Conservative Scientific Guidance**: No fabricated pesticides; evidence-based advice with citations from ICAR, TNAU, CPRI, and CICR.
- **Interactive Conversational Assistant**: Context-aware assistant for immediate action steps, prevention, and expert contact.
- **User Authentication & History**: Secure JWT authentication, bcrypt password hashing, and private diagnosis logs.
