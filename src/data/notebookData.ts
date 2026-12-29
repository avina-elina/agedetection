export interface EpochMetric {
  epoch: number;
  accuracy: number;
  loss: number;
  valAccuracy: number;
  valLoss: number;
  learningRate: number;
}

export interface ModelLayerSpec {
  id: number;
  name: string;
  type: "Input" | "Conv2D" | "BatchNormalization" | "Dropout" | "MaxPool2D" | "GlobalAveragePooling2D" | "Dense";
  outputShape: string;
  params: number;
  trainableParams: number;
  nonTrainableParams: number;
  config: string;
  stage: "Input" | "Block 1" | "Block 2" | "Block 3" | "Classifier";
  notes: string;
}

export const DEFAULT_CLASS_LABELS = [
  "Child (0-12)",
  "Teen (13-19)",
  "Young Adult (20-35)",
  "Adult (36-55)",
  "Senior (56+)",
];

export const HERO_LILY_IMAGE =
  "/src/assets/images/glowing_red_white_lily_hero_1798562315938.jpg";

export const BACK_COVER_LILY_IMAGE =
  "/src/assets/images/lily_back_cover_1798562317196.jpg";

export const MODEL_SUMMARY = {
  fileName: "age_model.keras",
  notebookName: "project_0276facd.ipynb",
  framework: "Keras / TensorFlow",
  inputShape: "(64, 64, 3)",
  normalization: "pixel / 255.0",
  totalParams: 1047813,
  trainableParams: 1046917,
  nonTrainableParams: 896,
  optimizer: "adam",
  loss: "sparse_categorical_crossentropy",
  classes: 5,
  callbacks: [
    "EarlyStopping(monitor='val_loss', patience=30, restore_best_weights=True)",
    "ReduceLROnPlateau(monitor='val_loss', patience=3)",
  ],
  bestEpoch: 1,
  bestValLoss: 1.6169,
  peakTrainAcc: 0.4479,
  peakValAcc: 0.2083,
  approxTrainSamples: 96,
  approxValSamples: 24,
  stepsPerEpoch: 3,
};

export const MODEL_LAYERS: ModelLayerSpec[] = [
  {
    id: 0,
    name: "input_layer",
    type: "Input",
    outputShape: "(64, 64, 3)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "shape=(64, 64, 3)",
    stage: "Input",
    notes: "Receives RGB images resized to 64×64 and scaled into [0, 1].",
  },
  {
    id: 1,
    name: "conv2d",
    type: "Conv2D",
    outputShape: "(60, 60, 64)",
    params: 4864,
    trainableParams: 4864,
    nonTrainableParams: 0,
    config: "filters=64, kernel=5×5, padding='valid', activation='relu'",
    stage: "Block 1",
    notes: "Captures low-level facial edges, contours, and skin shading.",
  },
  {
    id: 2,
    name: "batch_normalization",
    type: "BatchNormalization",
    outputShape: "(60, 60, 64)",
    params: 256,
    trainableParams: 128,
    nonTrainableParams: 128,
    config: "axis=-1, momentum=0.99",
    stage: "Block 1",
    notes: "Normalizes feature maps per channel to stabilize gradients.",
  },
  {
    id: 3,
    name: "dropout",
    type: "Dropout",
    outputShape: "(60, 60, 64)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "rate=0.5",
    stage: "Block 1",
    notes: "Drops 50% of activations during training to curb overfitting.",
  },
  {
    id: 4,
    name: "max_pooling2d",
    type: "MaxPool2D",
    outputShape: "(30, 30, 64)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "pool_size=(2, 2)",
    stage: "Block 1",
    notes: "Halves spatial dimensions while keeping strongest filter responses.",
  },
  {
    id: 5,
    name: "conv2d_1",
    type: "Conv2D",
    outputShape: "(26, 26, 128)",
    params: 204928,
    trainableParams: 204928,
    nonTrainableParams: 0,
    config: "filters=128, kernel=5×5, padding='valid', activation='relu'",
    stage: "Block 2",
    notes: "Extracts mid-level facial textures, brow lines, and eye regions.",
  },
  {
    id: 6,
    name: "batch_normalization_1",
    type: "BatchNormalization",
    outputShape: "(26, 26, 128)",
    params: 512,
    trainableParams: 256,
    nonTrainableParams: 256,
    config: "axis=-1, momentum=0.99",
    stage: "Block 2",
    notes: "Maintains stable activation scale across 128 channels.",
  },
  {
    id: 7,
    name: "dropout_1",
    type: "Dropout",
    outputShape: "(26, 26, 128)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "rate=0.7",
    stage: "Block 2",
    notes: "Aggressive 70% dropout—likely too high for ~120 training images.",
  },
  {
    id: 8,
    name: "max_pooling2d_1",
    type: "MaxPool2D",
    outputShape: "(13, 13, 128)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "pool_size=(2, 2)",
    stage: "Block 2",
    notes: "Compresses feature maps to 13×13 spatial resolution.",
  },
  {
    id: 9,
    name: "conv2d_2",
    type: "Conv2D",
    outputShape: "(9, 9, 256)",
    params: 819456,
    trainableParams: 819456,
    nonTrainableParams: 0,
    config: "filters=256, kernel=5×5, padding='valid', activation='relu'",
    stage: "Block 3",
    notes: "Highest-capacity layer encoding holistic age cues (78% of all weights).",
  },
  {
    id: 10,
    name: "batch_normalization_2",
    type: "BatchNormalization",
    outputShape: "(9, 9, 256)",
    params: 1024,
    trainableParams: 512,
    nonTrainableParams: 512,
    config: "axis=-1, momentum=0.99",
    stage: "Block 3",
    notes: "Normalizes deep 256-channel feature maps before pooling.",
  },
  {
    id: 11,
    name: "dropout_2",
    type: "Dropout",
    outputShape: "(9, 9, 256)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "rate=0.7",
    stage: "Block 3",
    notes: "Strong regularization; consider lowering to 0.3–0.4 when retraining.",
  },
  {
    id: 12,
    name: "max_pooling2d_2",
    type: "MaxPool2D",
    outputShape: "(4, 4, 256)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "pool_size=(2, 2)",
    stage: "Block 3",
    notes: "Downsamples 9×9 odd feature grid to 4×4 spatial cells.",
  },
  {
    id: 13,
    name: "global_average_pooling2d",
    type: "GlobalAveragePooling2D",
    outputShape: "(256,)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "data_format='channels_last'",
    stage: "Classifier",
    notes: "Averages each 4×4 map into one scalar, avoiding a massive Flatten layer.",
  },
  {
    id: 14,
    name: "dense",
    type: "Dense",
    outputShape: "(64,)",
    params: 16448,
    trainableParams: 16448,
    nonTrainableParams: 0,
    config: "units=64, activation='relu'",
    stage: "Classifier",
    notes: "Combines global visual descriptors into a compact 64-D representation.",
  },
  {
    id: 15,
    name: "dropout_3",
    type: "Dropout",
    outputShape: "(64,)",
    params: 0,
    trainableParams: 0,
    nonTrainableParams: 0,
    config: "rate=0.7",
    stage: "Classifier",
    notes: "Final dropout layer before softmax probability projection.",
  },
  {
    id: 16,
    name: "dense_1",
    type: "Dense",
    outputShape: "(5,)",
    params: 325,
    trainableParams: 325,
    nonTrainableParams: 0,
    config: "units=5, activation='softmax'",
    stage: "Classifier",
    notes: "Outputs normalized probability distribution across 5 age classes.",
  },
];

// Verbatim training history from project_0276facd.ipynb cell 18 stdout
export const TRAINING_HISTORY: EpochMetric[] = [
  { epoch: 1, accuracy: 0.1979, loss: 3.9494, valAccuracy: 0.0833, valLoss: 1.6169, learningRate: 1e-3 },
  { epoch: 2, accuracy: 0.2917, loss: 3.2760, valAccuracy: 0.0833, valLoss: 1.6397, learningRate: 1e-3 },
  { epoch: 3, accuracy: 0.2500, loss: 2.5329, valAccuracy: 0.0833, valLoss: 1.6571, learningRate: 1e-3 },
  { epoch: 4, accuracy: 0.3021, loss: 2.2536, valAccuracy: 0.1250, valLoss: 1.6352, learningRate: 1e-3 },
  { epoch: 5, accuracy: 0.3646, loss: 1.8892, valAccuracy: 0.2083, valLoss: 1.6404, learningRate: 1e-4 },
  { epoch: 6, accuracy: 0.2396, loss: 1.9261, valAccuracy: 0.1250, valLoss: 1.6647, learningRate: 1e-4 },
  { epoch: 7, accuracy: 0.3333, loss: 1.9232, valAccuracy: 0.0833, valLoss: 1.7142, learningRate: 1e-4 },
  { epoch: 8, accuracy: 0.2708, loss: 1.9784, valAccuracy: 0.0833, valLoss: 1.8035, learningRate: 1e-5 },
  { epoch: 9, accuracy: 0.3229, loss: 1.8875, valAccuracy: 0.0833, valLoss: 1.8987, learningRate: 1e-5 },
  { epoch: 10, accuracy: 0.3438, loss: 1.9138, valAccuracy: 0.0833, valLoss: 1.9937, learningRate: 1e-5 },
  { epoch: 11, accuracy: 0.2292, loss: 2.0875, valAccuracy: 0.0833, valLoss: 2.0925, learningRate: 1e-6 },
  { epoch: 12, accuracy: 0.4479, loss: 1.5786, valAccuracy: 0.0833, valLoss: 2.1788, learningRate: 1e-6 },
  { epoch: 13, accuracy: 0.2500, loss: 1.8564, valAccuracy: 0.0833, valLoss: 2.2524, learningRate: 1e-6 },
  { epoch: 14, accuracy: 0.2917, loss: 1.9703, valAccuracy: 0.0833, valLoss: 2.3194, learningRate: 1e-7 },
  { epoch: 15, accuracy: 0.2708, loss: 2.0672, valAccuracy: 0.0833, valLoss: 2.3794, learningRate: 1e-7 },
  { epoch: 16, accuracy: 0.2812, loss: 1.9533, valAccuracy: 0.0833, valLoss: 2.4367, learningRate: 1e-7 },
  { epoch: 17, accuracy: 0.2917, loss: 1.8356, valAccuracy: 0.0833, valLoss: 2.4908, learningRate: 1e-8 },
  { epoch: 18, accuracy: 0.2812, loss: 2.0530, valAccuracy: 0.0833, valLoss: 2.5388, learningRate: 1e-8 },
  { epoch: 19, accuracy: 0.3021, loss: 1.7869, valAccuracy: 0.0833, valLoss: 2.5870, learningRate: 1e-8 },
  { epoch: 20, accuracy: 0.3438, loss: 1.7710, valAccuracy: 0.0833, valLoss: 2.6335, learningRate: 1e-9 },
  { epoch: 21, accuracy: 0.3021, loss: 1.9540, valAccuracy: 0.0833, valLoss: 2.6788, learningRate: 1e-9 },
  { epoch: 22, accuracy: 0.2708, loss: 1.8626, valAccuracy: 0.0833, valLoss: 2.7237, learningRate: 1e-9 },
  { epoch: 23, accuracy: 0.3438, loss: 1.8464, valAccuracy: 0.0833, valLoss: 2.7679, learningRate: 1e-10 },
  { epoch: 24, accuracy: 0.2604, loss: 1.8305, valAccuracy: 0.0833, valLoss: 2.8127, learningRate: 1e-10 },
  { epoch: 25, accuracy: 0.3229, loss: 1.8582, valAccuracy: 0.0833, valLoss: 2.8564, learningRate: 1e-10 },
  { epoch: 26, accuracy: 0.2604, loss: 2.0611, valAccuracy: 0.0833, valLoss: 2.8988, learningRate: 1e-11 },
  { epoch: 27, accuracy: 0.3021, loss: 1.9596, valAccuracy: 0.0417, valLoss: 2.9393, learningRate: 1e-11 },
  { epoch: 28, accuracy: 0.3021, loss: 2.0264, valAccuracy: 0.1250, valLoss: 2.9787, learningRate: 1e-11 },
  { epoch: 29, accuracy: 0.3333, loss: 2.0129, valAccuracy: 0.0833, valLoss: 3.0191, learningRate: 1e-12 },
  { epoch: 30, accuracy: 0.3646, loss: 1.7476, valAccuracy: 0.1667, valLoss: 3.0573, learningRate: 1e-12 },
  { epoch: 31, accuracy: 0.3021, loss: 1.7802, valAccuracy: 0.1667, valLoss: 3.0949, learningRate: 1e-12 },
];

export interface DeploymentFile {
  id: string;
  filename: string;
  label: string;
  description: string;
  language: string;
  content: string;
}

export const DEPLOYMENT_FILES: DeploymentFile[] = [
  {
    id: "vercel",
    filename: "vercel.json",
    label: "vercel.json",
    description: "Routes Vite static build alongside the Python serverless inference endpoint.",
    language: "json",
    content: `{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "functions": {
    "api/predict.py": {
      "runtime": "python3.12",
      "maxDuration": 30
    }
  },
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}`,
  },
  {
    id: "predict",
    filename: "api/predict.py",
    label: "api/predict.py",
    description: "Loads your trained age_model.keras file with exact 64×64 RGB / 255 preprocessing.",
    language: "python",
    content: `import base64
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
        import keras
        _MODEL = keras.models.load_model(MODEL_PATH)
    return _MODEL

def preprocess_image(image_bytes: bytes) -> np.ndarray:
    img = Image.open(io.BytesIO(image_bytes)).resize((64, 64)).convert("RGB")
    arr = np.asarray(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        data = json.loads(self.rfile.read(length).decode("utf-8"))
        b64 = data.get("imageBase64", "")
        if "," in b64:
            b64 = b64.split(",", 1)[1]
        tensor = preprocess_image(base64.b64decode(b64))
        preds = get_model().predict(tensor, verbose=0)[0]
        labels = data.get("classLabels") or CLASS_LABELS
        probs = [
            {"label": str(labels[i]), "probability": round(float(preds[i]) * 100.0, 2)}
            for i in range(len(preds))
        ]
        top = max(probs, key=lambda item: item["probability"])
        body = json.dumps({
            "predictedClass": top["label"],
            "confidence": top["probability"],
            "probabilities": probs,
            "inputTensorShape": [1, 64, 64, 3],
        }).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)`,
  },
  {
    id: "tfjs",
    filename: "export_tfjs.py",
    label: "export_tfjs.py",
    description: "Converts age_model.keras into TensorFlow.js format for client-side browser inference.",
    language: "python",
    content: `from pathlib import Path
import subprocess
import sys
import keras

SOURCE_MODEL = Path("age_model.keras")
SAVED_MODEL_DIR = Path("saved_model_export")
TFJS_OUTPUT_DIR = Path("public/tfjs_model")

if not SOURCE_MODEL.exists():
    sys.exit(f"Error: {SOURCE_MODEL} not found.")

model = keras.models.load_model(SOURCE_MODEL)
model.export(str(SAVED_MODEL_DIR))
TFJS_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

subprocess.run([
    "tensorflowjs_converter",
    "--input_format=tf_saved_model",
    "--output_format=tfjs_graph_model",
    str(SAVED_MODEL_DIR),
    str(TFJS_OUTPUT_DIR),
], check=True)
print("Exported to public/tfjs_model/")`,
  },
  {
    id: "requirements",
    filename: "requirements.txt",
    label: "requirements.txt",
    description: "Python runtime dependencies for Vercel serverless inference.",
    language: "text",
    content: `keras>=3.6.0
tensorflow-cpu>=2.18.0
numpy>=1.26.0
pillow>=11.0.0`,
  },
  {
    id: "package",
    filename: "package.json",
    label: "package.json",
    description: "Updated Node 22 / npm 10+ configuration with React 19, Vite 8, and Tailwind 4.",
    language: "json",
    content: `{
  "name": "lily-age-detection",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "engines": {
    "node": ">=22.0.0",
    "npm": ">=10.0.0"
  },
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build && esbuild server.ts --bundle --platform=node --format=esm --packages=external --outfile=server.js",
    "start": "node server.js",
    "lint": "tsc --noEmit"
  }
}`,
  },
];
