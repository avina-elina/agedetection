"""
Vercel Python Serverless Function for TF-Keras age_model.keras inference.

Place your trained `age_model.keras` file in the repository root (or set
MODEL_PATH in Vercel environment variables), and update CLASS_LABELS to match
your sklearn LabelEncoder().classes_ order from the training notebook.
"""

from __future__ import annotations

import base64
import io
import json
import os
from http.server import BaseHTTPRequestHandler

import numpy as np
from PIL import Image

MODEL_PATH = os.environ.get("MODEL_PATH", "age_model.keras")
CLASS_LABELS = [
    "Child (0-12)",
    "Teen (13-19)",
    "Young Adult (20-35)",
    "Adult (36-55)",
    "Senior (56+)",
]

_MODEL = None


def get_model():
    global _MODEL
    if _MODEL is None:
        import keras  # Lazy import speeds up cold-start error reporting

        _MODEL = keras.models.load_model(MODEL_PATH)
    return _MODEL


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """Exact preprocessing from project_0276facd.ipynb: resize(64,64), RGB, /255."""
    img = Image.open(io.BytesIO(image_bytes))
    img = img.resize((64, 64))
    img = img.convert("RGB")
    arr = np.asarray(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)  # Shape: (1, 64, 64, 3)


class handler(BaseHTTPRequestHandler):
    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self) -> None:
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(content_length)
            data = json.loads(raw_body.decode("utf-8"))

            image_b64 = data.get("imageBase64", "")
            if "," in image_b64:
                image_b64 = image_b64.split(",", 1)[1]
            if not image_b64:
                self._send_json(400, {"error": "Missing imageBase64 field."})
                return

            if not os.path.exists(MODEL_PATH):
                self._send_json(
                    503,
                    {
                        "error": f"Model weights '{MODEL_PATH}' not found. "
                        "Commit age_model.keras or set MODEL_PATH."
                    },
                )
                return

            labels = data.get("classLabels")
            if not isinstance(labels, list) or len(labels) != 5:
                labels = CLASS_LABELS

            tensor = preprocess_image(base64.b64decode(image_b64))
            model = get_model()
            preds = model.predict(tensor, verbose=0)[0]

            probabilities = [
                {
                    "label": str(labels[i]),
                    "probability": round(float(preds[i]) * 100.0, 2),
                }
                for i in range(len(preds))
            ]
            top = max(probabilities, key=lambda item: item["probability"])

            self._send_json(
                200,
                {
                    "faceDetected": True,
                    "predictedClass": top["label"],
                    "estimatedAgeRange": top["label"],
                    "confidence": top["probability"],
                    "probabilities": probabilities,
                    "inputTensorShape": [1, 64, 64, 3],
                },
            )
        except Exception as exc:
            self._send_json(500, {"error": str(exc)})
