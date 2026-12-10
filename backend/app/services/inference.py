import io
import json
import os
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
from PIL import Image

from app.core.config import settings

# Supported crops and their configured classes in our agricultural vision model
SUPPORTED_CROPS_CLASSES: Dict[str, List[str]] = {
    "Tomato": [
        "Tomato Early Blight",
        "Tomato Late Blight",
        "Tomato Healthy",
    ],
    "Rice": [
        "Rice Bacterial Leaf Blight",
        "Rice Blast",
        "Rice Healthy",
    ],
    "Chilli": [
        "Chilli Leaf Curl",
        "Chilli Anthracnose (Fruit Rot / Dieback)",
        "Chilli Healthy",
    ],
    "Potato": [
        "Potato Early Blight",
        "Potato Late Blight",
        "Potato Healthy",
    ],
    "Cotton": [
        "Cotton Bacterial Blight",
        "Cotton Healthy",
    ],
}

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


class PlantInferenceEngine:
    """
    Agricultural Computer Vision Inference Service.

    - Validates image readability, resolution, and botanical leaf/crop presence.
    - Loads trained MobileNetV3 weights (.onnx via OpenCV DNN or .pt via PyTorch)
      when available on disk.
    - Falls back to an OpenCV HSV chlorophyll/necrosis & lesion morphology pipeline
      when trained neural weights are not present.
    """

    def __init__(self) -> None:
        self.weights_path = settings.MODEL_PATH
        self.confidence_threshold = settings.MODEL_CONFIDENCE_THRESHOLD
        self.input_size: Tuple[int, int] = (224, 224)

        self._onnx_net: Optional[Any] = None
        self._torch_model: Optional[Any] = None
        self._model_classes: List[str] = []
        self.is_weights_loaded = False

        self._try_load_weights()

        if self.is_weights_loaded:
            self.model_version = "MobileNetV3-Plant-v1.0"
            self.active_engine_description = "MobileNetV3-Plant-v1.0 (Neural Network Weights Loaded)"
        else:
            self.model_version = "Botanical-HSV-CV-v1.0"
            self.active_engine_description = (
                "Botanical-HSV-CV-v1.0 (OpenCV HSV & Lesion Screening Fallback; "
                "no trained MobileNetV3 weights loaded)"
            )

    def _try_load_weights(self) -> None:
        """Attempt to load ONNX (via OpenCV DNN) or PyTorch weights if present."""
        onnx_candidate = (
            self.weights_path
            if self.weights_path.endswith(".onnx")
            else os.path.splitext(self.weights_path)[0] + ".onnx"
        )
        labels_candidate = os.path.splitext(self.weights_path)[0] + ".labels.json"

        if os.path.exists(labels_candidate):
            try:
                with open(labels_candidate, "r", encoding="utf-8") as f:
                    loaded_labels = json.load(f)
                if isinstance(loaded_labels, list):
                    self._model_classes = [str(c) for c in loaded_labels]
            except Exception:
                self._model_classes = []

        if os.path.exists(onnx_candidate):
            try:
                self._onnx_net = cv2.dnn.readNetFromONNX(onnx_candidate)
                if self._model_classes:
                    self.is_weights_loaded = True
                    return
            except Exception:
                self._onnx_net = None

        if os.path.exists(self.weights_path) and self.weights_path.endswith(".pt"):
            try:
                import torch
                import torch.nn as nn
                from torchvision import models

                checkpoint = torch.load(self.weights_path, map_location="cpu")
                classes = checkpoint.get("classes", [])
                if classes:
                    model = models.mobilenet_v3_large(weights=None)
                    in_features = model.classifier[3].in_features
                    model.classifier[3] = nn.Linear(in_features, len(classes))
                    model.load_state_dict(checkpoint["model_state_dict"])
                    model.eval()
                    self._torch_model = model
                    self._model_classes = [str(c) for c in classes]
                    self.is_weights_loaded = True
            except Exception:
                self._torch_model = None

    def get_supported_crops(self) -> Dict[str, List[str]]:
        return SUPPORTED_CROPS_CLASSES

    def check_is_botanical_leaf(self, image: Image.Image) -> Dict[str, Any]:
        """
        Botanical content validation check:
        Ensures the image represents real plant foliage, leaves, or field crops
        using HSV color-space segmentation and synthetic-graphic filtering.
        """
        rgb_img = np.array(image.convert("RGB").resize((120, 120)), dtype=np.uint8)

        if float(np.std(rgb_img)) < 10.0:
            return {
                "is_leaf": False,
                "reason": "Image has very low contrast or is blank. Please photograph a plant leaf.",
            }

        r = rgb_img[:, :, 0].astype(np.float32)
        g = rgb_img[:, :, 1].astype(np.float32)
        b = rgb_img[:, :, 2].astype(np.float32)

        # Reject synthetic neon graphics / diagrams
        cyan_mask = (g > 140) & (b > 160) & (r < 100)
        magenta_mask = (r > 160) & (b > 160) & (g < 100)
        if float(np.mean(cyan_mask | magenta_mask)) > 0.05:
            return {
                "is_leaf": False,
                "reason": (
                    "This image appears to be a digital graphic, diagram, or synthetic illustration, "
                    "not a real plant or crop leaf. Please photograph a natural crop leaf in the field."
                ),
            }

        # Convert to OpenCV HSV (H: 0-179, S: 0-255, V: 0-255)
        hsv = cv2.cvtColor(rgb_img, cv2.COLOR_RGB2HSV)
        h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]

        # Healthy green foliage (H ~ 32-90 in OpenCV scale)
        green_foliage = (h >= 32) & (h <= 92) & (s >= 35) & (v >= 30)
        # Chlorotic / yellowing foliage or straw tones (H ~ 18-32)
        chlorotic_foliage = (h >= 16) & (h < 32) & (s >= 40) & (v >= 45)
        # Necrotic brown lesions / stems / ripe pods (H ~ 5-18 or red fruit 0-8 / 170-179)
        necrotic_or_fruit = (((h >= 4) & (h < 16)) | (h >= 170)) & (s >= 45) & (v >= 35)

        biomass_ratio = float(np.mean(green_foliage | chlorotic_foliage | necrotic_or_fruit))
        if biomass_ratio < 0.08:
            return {
                "is_leaf": False,
                "reason": (
                    "No agricultural plant foliage, fruit, or leaves detected in this photograph. "
                    "Please upload a clear photo of your crop."
                ),
            }

        return {"is_leaf": True, "reason": "Plant foliage confirmed."}

    def _predict_with_neural_model(self, rgb_224: np.ndarray, crop_classes: List[str]) -> Optional[np.ndarray]:
        """Run neural inference if ONNX or PyTorch weights are loaded, filtering to crop_classes."""
        norm = ((rgb_224.astype(np.float32) / 255.0) - IMAGENET_MEAN) / IMAGENET_STD
        chw = np.transpose(norm, (2, 0, 1))[np.newaxis, ...].astype(np.float32)

        raw_logits: Optional[np.ndarray] = None
        if self._onnx_net is not None:
            self._onnx_net.setInput(chw)
            raw_logits = self._onnx_net.forward().flatten()
        elif self._torch_model is not None:
            import torch

            with torch.no_grad():
                tensor = torch.from_numpy(chw)
                raw_logits = self._torch_model(tensor).numpy().flatten()

        if raw_logits is None or len(self._model_classes) != len(raw_logits):
            return None

        class_to_idx = {name: i for i, name in enumerate(self._model_classes)}
        crop_logits = []
        for cls_name in crop_classes:
            idx = class_to_idx.get(cls_name)
            crop_logits.append(float(raw_logits[idx]) if idx is not None else -10.0)

        logits_arr = np.array(crop_logits, dtype=np.float32)
        exp_logits = np.exp(logits_arr - np.max(logits_arr))
        return exp_logits / np.sum(exp_logits)

    def _predict_with_hsv_cv(self, rgb_224: np.ndarray, crop_classes: List[str]) -> np.ndarray:
        """
        OpenCV HSV & lesion morphology screening fallback when neural weights are absent.
        Measures chlorophyll coverage, chlorosis, dark necrosis, edge sharpness, and spot count.
        """
        hsv = cv2.cvtColor(rgb_224, cv2.COLOR_RGB2HSV)
        h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]

        # 1. Healthy chlorophyll lush green foliage
        healthy_mask = (h >= 35) & (h <= 88) & (s >= 45) & (v >= 40)
        healthy_ratio = float(np.mean(healthy_mask))

        # 2. Chlorosis / yellow halos
        chlorosis_mask = (h >= 18) & (h < 35) & (s >= 50) & (v >= 70)
        chlorosis_ratio = float(np.mean(chlorosis_mask))

        # 3. Necrosis / dark brown or water-soaked lesions
        necrosis_mask = (((h >= 3) & (h < 18) & (s >= 40) & (v >= 25) & (v <= 175)) | ((v < 70) & (s < 110)))
        necrosis_ratio = float(np.mean(necrosis_mask))

        # 4. Lesion spot density & edge texture via OpenCV Laplacian + connected components
        gray = cv2.cvtColor(rgb_224, cv2.COLOR_RGB2GRAY)
        lap_var = float(np.clip(cv2.Laplacian(gray, cv2.CV_32F).var() / 1200.0, 0.0, 1.0))

        lesion_uint8 = necrosis_mask.astype(np.uint8) * 255
        num_labels, _, stats, _ = cv2.connectedComponentsWithStats(lesion_uint8, connectivity=8)
        spot_count = sum(
            1 for i in range(1, num_labels) if 12 <= stats[i, cv2.CC_STAT_AREA] <= 2500
        )
        spot_density = float(np.clip(spot_count / 25.0, 0.0, 1.0))

        logits = []
        for cls in crop_classes:
            if "Healthy" in cls:
                score = (healthy_ratio * 4.5) - (necrosis_ratio * 3.5) - (chlorosis_ratio * 1.5) + 0.15
            elif "Early Blight" in cls:
                score = (necrosis_ratio * 4.0) + (spot_density * 2.2) + (lap_var * 1.6) + (chlorosis_ratio * 1.1)
            elif "Late Blight" in cls:
                score = (necrosis_ratio * 3.8) + (chlorosis_ratio * 2.4) + 0.2
            elif "Leaf Curl" in cls:
                score = (chlorosis_ratio * 3.6) + (lap_var * 2.0)
            elif "Anthracnose" in cls:
                score = (necrosis_ratio * 3.9) + (spot_density * 2.1)
            elif "Bacterial" in cls:
                score = (chlorosis_ratio * 3.0) + (necrosis_ratio * 3.1) + (spot_density * 1.2)
            elif "Blast" in cls:
                score = (necrosis_ratio * 3.8) + (spot_density * 1.8) + 0.25
            else:
                score = 0.5
            logits.append(max(score, 0.08))

        logits_arr = np.array(logits, dtype=np.float32)
        temperature = 0.8
        scaled = logits_arr / temperature
        exp_logits = np.exp(scaled - np.max(scaled))
        return exp_logits / np.sum(exp_logits)

    def predict(self, image_bytes: bytes, crop_type: str) -> Dict[str, Any]:
        if crop_type not in SUPPORTED_CROPS_CLASSES:
            return {
                "status": "Unsupported image",
                "predicted_class": "Unsupported Crop",
                "confidence": 0.0,
                "model_version": self.model_version,
                "is_leaf_detected": False,
                "cautionary_note": f"Crop '{crop_type}' is not currently in the supported crop registry.",
                "alternative_possibilities": [],
            }

        try:
            image = Image.open(io.BytesIO(image_bytes))
            image.load()
        except Exception:
            return {
                "status": "Unsupported image",
                "predicted_class": "Invalid File",
                "confidence": 0.0,
                "model_version": self.model_version,
                "is_leaf_detected": False,
                "cautionary_note": "The uploaded file could not be decoded as a valid image.",
                "alternative_possibilities": [],
            }

        if image.width < 80 or image.height < 80:
            return {
                "status": "Unsupported image",
                "predicted_class": "Image Too Small",
                "confidence": 0.0,
                "model_version": self.model_version,
                "is_leaf_detected": False,
                "cautionary_note": "Resolution too low for disease pattern analysis. Minimum 80x80 required.",
                "alternative_possibilities": [],
            }

        leaf_check = self.check_is_botanical_leaf(image)
        if not leaf_check["is_leaf"]:
            return {
                "status": "Unsupported image",
                "predicted_class": "Not a Plant / Non-Crop Image",
                "confidence": 0.0,
                "model_version": self.model_version,
                "is_leaf_detected": False,
                "cautionary_note": leaf_check["reason"],
                "alternative_possibilities": [],
            }

        rgb_224 = np.array(image.convert("RGB").resize(self.input_size), dtype=np.uint8)
        classes = SUPPORTED_CROPS_CLASSES[crop_type]

        probabilities = None
        if self.is_weights_loaded:
            probabilities = self._predict_with_neural_model(rgb_224, classes)
        if probabilities is None:
            probabilities = self._predict_with_hsv_cv(rgb_224, classes)

        top_idx = int(np.argmax(probabilities))
        top_class = classes[top_idx]
        top_confidence = round(float(probabilities[top_idx]), 4)

        sorted_indices = np.argsort(probabilities)[::-1]
        alternatives = [
            {"class_name": classes[int(idx)], "confidence": round(float(probabilities[int(idx)]), 4)}
            for idx in sorted_indices[1:]
        ]

        if top_confidence < self.confidence_threshold:
            status = "Inconclusive result"
            cautionary_note = (
                f"Confidence score ({int(top_confidence * 100)}%) is below the diagnostic confidence threshold "
                f"({int(self.confidence_threshold * 100)}%). Several conditions (soil nutrient deficiency, drought, or insect feeding) "
                "can produce resembling symptoms. Inspect the foliage under natural sunlight or contact your agricultural officer."
            )
        elif "Healthy" in top_class:
            status = "No disease detected by the model"
            cautionary_note = (
                "The inspected crop specimen displays healthy visual characteristics without severe pathological blighting. "
                "Note: Foliar visual screening does not detect microscopic root nematodes or soil-borne vascular wilt. "
                "Continue standard cultural practices."
            )
        else:
            status = "Possible disease detected"
            cautionary_note = (
                f"Visual patterns indicate symptoms consistent with {top_class} ({int(top_confidence * 100)}% match). "
                "Corroborate with local field conditions before chemical intervention."
            )

        return {
            "status": status,
            "predicted_class": top_class,
            "confidence": top_confidence,
            "model_version": self.model_version,
            "is_leaf_detected": True,
            "cautionary_note": cautionary_note,
            "alternative_possibilities": alternatives,
        }


plant_engine = PlantInferenceEngine()
