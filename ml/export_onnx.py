"""
Export a trained MobileNetV3 plant disease PyTorch checkpoint to ONNX format.
"""

import argparse
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Export MobileNetV3 checkpoint to ONNX")
    parser.add_argument(
        "--weights",
        type=str,
        default="ml/weights/mobilenetv3_plant_disease.pt",
        help="Path to PyTorch .pt checkpoint",
    )
    parser.add_argument(
        "--output",
        type=str,
        default="ml/weights/mobilenetv3_plant_disease.onnx",
        help="Output .onnx path",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    try:
        import torch
        import torch.nn as nn
        from torchvision import models
    except ImportError as exc:
        raise SystemExit("PyTorch and torchvision are required to export ONNX models.") from exc

    checkpoint = torch.load(args.weights, map_location="cpu")
    classes = checkpoint["classes"]

    model = models.mobilenet_v3_large(weights=None)
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, len(classes))
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    dummy_input = torch.randn(1, 3, 224, 224)
    output_path = Path(args.output)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    torch.onnx.export(
        model,
        dummy_input,
        str(output_path),
        input_names=["input"],
        output_names=["logits"],
        dynamic_axes={"input": {0: "batch_size"}, "logits": {0: "batch_size"}},
        opset_version=17,
    )
    print(f"Exported ONNX model to {output_path}")


if __name__ == "__main__":
    main()

