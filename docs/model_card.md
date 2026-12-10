# Model Card: MobileNetV3-Plant-v1.0 & Botanical-HSV-CV-v1.0

## Model Details
- **Primary Neural Architecture**: MobileNetV3-Large (`ml/train.py`, `ml/export_onnx.py`) loaded from `ml/weights/mobilenetv3_plant_disease.{onnx,pt}` when trained weights are present.
- **Built-in Fallback Engine**: `Botanical-HSV-CV-v1.0` (OpenCV HSV chlorophyll/chlorosis/necrosis segmentation + Laplacian texture and lesion spot morphology) used automatically when neural weights are not loaded.
- **Input Dimensions**: 224 x 224 x 3 (RGB).
- **Target Crops**: Tomato, Rice, Chilli, Potato, Cotton.
- **Normalization**: ImageNet standards (mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]).

## Intended Use
Field screening for visual foliar lesions in smallholder farms across Tamil Nadu, Andhra Pradesh, Karnataka, Maharashtra, and Punjab.

## Supported Pathologies
1. **Tomato**: Early Blight (*Alternaria solani*), Late Blight (*Phytophthora infestans*), Healthy.
2. **Rice**: Bacterial Leaf Blight (*Xanthomonas oryzae*), Blast (*Magnaporthe oryzae*), Healthy.
3. **Chilli**: Leaf Curl Virus (Begomovirus), Anthracnose Fruit Rot (*Colletotrichum capsici*), Healthy.
4. **Potato**: Early Blight (*Alternaria solani*), Late Blight (*Phytophthora infestans*), Healthy.
5. **Cotton**: Bacterial Blight / Black Arm (*Xanthomonas citri pv. malvacearum*), Healthy.

## Known Limitations
- Model analyzes leaf surfaces only; root nematodes, soil pH deficiencies, or vascular wilts in stems require physical soil testing and root collar inspection.
- Severe glare or heavy dust on leaves may suppress lesion contrast.
- Minimum diagnostic threshold is calibrated at 0.60 (60%). Values under 60% produce an explicit inconclusive warning.
