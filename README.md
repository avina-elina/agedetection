# Lily Age Detection

Web application integrating the TF-Keras 5-class CNN architecture from `project_0276facd.ipynb` with a pure black glowing red-and-white lily cover and wine-red starfield.

## Local Development (Node 22+ & npm 10+)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to GitHub + Vercel

1. **Push to GitHub** using the GitHub integration or `git push`.
2. **Import into Vercel** (`vercel.json` is preconfigured for Vite + Python serverless functions).
3. **Choose your inference backend**:
   - **Included Express Vision API (`/api/predict-age`)**: Set `GEMINI_API_KEY` in Vercel Project Settings → Environment Variables.
   - **Your own `age_model.keras` weights (`/api/predict`)**: Place `age_model.keras` at the repository root, confirm `CLASS_LABELS` in `api/predict.py` matches `LabelEncoder().classes_`, and push to GitHub. Vercel will build `api/predict.py` using `requirements.txt`.
   - **Browser-side TF.js**: Run `python export_tfjs.py` to export `age_model.keras` into `public/tfjs_model/`.

## Model Preprocessing Specification

- Input resize: `64 × 64` pixels
- Color mode: `RGB` (3 channels)
- Normalization: `pixel / 255.0` → float32 tensor `[1, 64, 64, 3]`
- Output: 5-class `softmax` probability vector
