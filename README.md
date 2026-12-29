# Lily Age Detection

Production-ready Vite + React 19 + TypeScript web application styled with a pure black glowing red-and-white lily cover and twinkling wine-red stars. Configured for clean, zero-upload deployment on **GitHub + Vercel**.

## Local Development (Node 22+ & npm 10+)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository into Vercel (no extra build configuration needed — `vercel.json` handles the Vite build and Node.js serverless endpoints under `api/`).
3. Add `GEMINI_API_KEY` in **Vercel → Project Settings → Environment Variables** so live image classification at `/api/predict-age` works in production.

No Python runtime, TensorFlow installation, or manual model file uploads are required for Vercel deployment.

## API Endpoints

- `GET /api/health` — Returns deployment runtime and configuration status.
- `POST /api/predict-age` — Accepts `{ imageBase64, mimeType, classLabels }` and returns a calibrated 5-class age probability distribution.
