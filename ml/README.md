# Thulir / AgriScan AI — ML Training & Weights

This directory contains the training and export pipeline for the **MobileNetV3-Large** plant disease classification model covering the 14 supported crop/pathology classes across Tomato, Rice, Chilli, Potato, and Cotton.

## Directory Layout
- `train.py` — PyTorch MobileNetV3-Large transfer-learning training script (`ImageFolder` dataset format).
- `export_onnx.py` — Exports trained `.pt` checkpoints to `.onnx` for lightweight production inference.
- `weights/` — Place trained weights (`mobilenetv3_plant_disease.pt` or `mobilenetv3_plant_disease.onnx`) here.

## Training Quickstart
Install ML training dependencies in a Python environment supported by PyTorch (e.g., Python 3.10–3.12):
```bash
pip install torch torchvision onnx
python ml/train.py --data-dir path/to/dataset --epochs 15 --output ml/weights/mobilenetv3_plant_disease.pt
```

### Expected Dataset Structure (`ImageFolder`)
Organize labeled leaf images into folders matching the supported class names:
```
dataset/
  train/
    Tomato Early Blight/
    Tomato Late Blight/
    Tomato Healthy/
    Rice Bacterial Leaf Blight/
    ...
  val/
    Tomato Early Blight/
    ...
```

## Runtime Fallback Behavior
If `ml/weights/mobilenetv3_plant_disease.pt` (or `.onnx`) is not present—or PyTorch/ONNX Runtime is not installed in the backend environment—the backend `PlantInferenceEngine` automatically falls back to the **OpenCV HSV Chlorophyll & Lesion Screening Pipeline** (`Botanical-HSV-CV-v1.0`) and reports the active engine transparently via `/api/health`.

