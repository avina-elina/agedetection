"""
Export age_model.keras to TensorFlow.js Layers format for zero-server
browser inference or edge deployment.

Usage:
    pip install tensorflowjs keras tensorflow
    python export_tfjs.py
"""

from pathlib import Path
import keras
import subprocess
import sys

SOURCE_MODEL = Path("age_model.keras")
SAVED_MODEL_DIR = Path("saved_model_export")
TFJS_OUTPUT_DIR = Path("public/tfjs_model")


def main() -> None:
    if not SOURCE_MODEL.exists():
        sys.exit(f"Error: {SOURCE_MODEL} not found in {Path.cwd()}")

    print(f"Loading {SOURCE_MODEL}...")
    model = keras.models.load_model(SOURCE_MODEL)
    model.summary()

    print(f"Exporting SavedModel to {SAVED_MODEL_DIR}...")
    model.export(str(SAVED_MODEL_DIR))

    TFJS_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Converting to TensorFlow.js in {TFJS_OUTPUT_DIR}...")
    subprocess.run(
        [
            "tensorflowjs_converter",
            "--input_format=tf_saved_model",
            "--output_format=tfjs_graph_model",
            str(SAVED_MODEL_DIR),
            str(TFJS_OUTPUT_DIR),
        ],
        check=True,
    )
    print(f"Done. Place {TFJS_OUTPUT_DIR} in your GitHub repo and deploy to Vercel.")


if __name__ == "__main__":
    main()
