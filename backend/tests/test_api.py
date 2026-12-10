import io
import os
import uuid
import numpy as np
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from app.main import app
from app.database.session import SessionLocal
from app.models.models import User, Diagnosis

client = TestClient(app)


def _make_image_bytes(rgb_array: np.ndarray, fmt: str = "JPEG") -> io.BytesIO:
    img = Image.fromarray(rgb_array.astype(np.uint8), mode="RGB")
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    buf.seek(0)
    return buf


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "model_version" in data
    assert data["confidence_threshold"] == 0.60
    assert data["supported_crops_count"] == 5


def test_crops_endpoint():
    response = client.get("/api/crops")
    assert response.status_code == 200
    data = response.json()
    crops = data["crops"]
    for crop in ["Tomato", "Rice", "Chilli", "Potato", "Cotton"]:
        assert crop in crops


def test_disease_info_and_not_found():
    response = client.get("/api/diseases/Tomato Early Blight")
    assert response.status_code == 200
    data = response.json()
    assert data["disease_name"] == "Tomato Early Blight"
    assert "Alternaria solani" in data["scientific_name"]
    assert "symptoms_ta" in data
    assert "TNAU" in data["source_name"]

    missing = client.get("/api/diseases/NonExistentDisease")
    assert missing.status_code == 404


def test_auth_and_history_lifecycle():
    unique_email = f"farmer_{uuid.uuid4().hex[:8]}@agriscan.in"

    # Unauthenticated history access should return 401
    unauth = client.get("/api/diagnoses")
    assert unauth.status_code == 401

    # Register
    reg_res = client.post(
        "/api/auth/register",
        json={
            "email": unique_email,
            "password": "strongPassword123",
            "preferred_language": "ta",
        },
    )
    assert reg_res.status_code == 200
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Login
    login_res = client.post(
        "/api/auth/login",
        json={"email": unique_email, "password": "strongPassword123"},
    )
    assert login_res.status_code == 200

    # Profile
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == unique_email

    # Authenticated analyze creates a diagnosis record and upload file
    arr = np.zeros((250, 250, 3), dtype=np.uint8)
    arr[:, :] = [34, 139, 34]
    # Add natural variation so contrast check passes comfortably
    arr[::2, ::2] = [42, 160, 42]
    buf = _make_image_bytes(arr)

    analyze_res = client.post(
        "/api/analyze",
        headers=headers,
        data={"crop_type": "Tomato", "location": "Coimbatore"},
        files={"file": ("leaf.jpg", buf, "image/jpeg")},
    )
    assert analyze_res.status_code == 200
    diag_id = analyze_res.json()["diagnosis_id"]
    assert diag_id is not None

    # List & get single diagnosis
    list_res = client.get("/api/diagnoses", headers=headers)
    assert list_res.status_code == 200
    items = list_res.json()
    assert any(item["id"] == diag_id for item in items)

    detail_res = client.get(f"/api/diagnoses/{diag_id}", headers=headers)
    assert detail_res.status_code == 200
    assert detail_res.json()["location"] == "Coimbatore"
    image_url = detail_res.json()["image_url"]
    assert image_url is not None
    uploaded_filename = image_url.split("/")[-1]
    uploaded_path = os.path.join(os.getcwd(), "uploads", uploaded_filename)
    assert os.path.exists(uploaded_path)

    # Delete diagnosis cleans up both DB row and uploaded image file
    del_res = client.delete(f"/api/diagnoses/{diag_id}", headers=headers)
    assert del_res.status_code == 200
    assert not os.path.exists(uploaded_path)

    after_del = client.get(f"/api/diagnoses/{diag_id}", headers=headers)
    assert after_del.status_code == 404

    # Clean up test user
    with SessionLocal() as db:
        db.query(Diagnosis).filter(Diagnosis.user_id == reg_res.json()["user_id"]).delete()
        db.query(User).filter(User.email == unique_email).delete()
        db.commit()


def test_analyze_crop_with_leaf_image():
    arr = np.zeros((250, 250, 3), dtype=np.uint8)
    arr[:, :] = [34, 139, 34]
    arr[::2, ::2] = [44, 158, 44]
    buf = _make_image_bytes(arr)

    response = client.post(
        "/api/analyze",
        data={"crop_type": "Tomato"},
        files={"file": ("leaf.jpg", buf, "image/jpeg")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["crop_type"] == "Tomato"
    assert data["is_leaf_detected"] is True
    assert data["predicted_class"] == "Tomato Healthy"
    assert data["status"] == "No disease detected by the model"
    assert data["guidance"] is not None


def test_analyze_rejects_invalid_and_non_leaf_inputs():
    # 1. Blank low-contrast image
    blank = np.full((200, 200, 3), 128, dtype=np.uint8)
    res_blank = client.post(
        "/api/analyze",
        data={"crop_type": "Tomato"},
        files={"file": ("blank.jpg", _make_image_bytes(blank), "image/jpeg")},
    )
    assert res_blank.status_code == 200
    assert res_blank.json()["status"] == "Unsupported image"
    assert res_blank.json()["is_leaf_detected"] is False

    # 2. Image smaller than 80x80
    tiny = np.full((40, 40, 3), 60, dtype=np.uint8)
    res_tiny = client.post(
        "/api/analyze",
        data={"crop_type": "Tomato"},
        files={"file": ("tiny.jpg", _make_image_bytes(tiny), "image/jpeg")},
    )
    assert res_tiny.status_code == 200
    assert res_tiny.json()["predicted_class"] == "Image Too Small"

    # 3. Unsupported crop
    res_crop = client.post(
        "/api/analyze",
        data={"crop_type": "Mango"},
        files={"file": ("leaf.jpg", _make_image_bytes(blank), "image/jpeg")},
    )
    assert res_crop.status_code == 400

    # 4. Invalid file extension
    res_ext = client.post(
        "/api/analyze",
        data={"crop_type": "Tomato"},
        files={"file": ("doc.txt", io.BytesIO(b"hello"), "text/plain")},
    )
    assert res_ext.status_code == 400


def test_conversational_assistant_bilingual():
    res_en = client.post(
        "/api/assistant",
        json={
            "question": "What should I do right now to prevent early blight from spreading?",
            "crop_type": "Tomato",
            "predicted_disease": "Tomato Early Blight",
            "language": "en",
        },
    )
    assert res_en.status_code == 200
    data_en = res_en.json()
    assert "answer" in data_en
    assert len(data_en["suggested_followups"]) > 0

    res_ta = client.post(
        "/api/assistant",
        json={
            "question": "இதன் அறிகுறிகள் என்ன?",
            "crop_type": "Tomato",
            "predicted_disease": "Tomato Early Blight",
            "language": "ta",
        },
    )
    assert res_ta.status_code == 200
    data_ta = res_ta.json()
    assert "அறிகுறிகள்" in data_ta["answer"]

    res_unknown = client.post(
        "/api/assistant",
        json={"question": "General question", "language": "en"},
    )
    assert res_unknown.status_code == 200
    assert res_unknown.json()["context_used"] == "General Advisory"
