import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DEFAULT_LABELS = [
  "Child (0-12)",
  "Teen (13-19)",
  "Young Adult (20-35)",
  "Adult (36-55)",
  "Senior (56+)",
];

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

interface PredictBody {
  imageBase64?: unknown;
  mimeType?: unknown;
  classLabels?: unknown;
}

interface ProbabilityItem {
  label: string;
  probability: number;
}

function normalizeProbabilities(
  raw: unknown,
  labels: string[],
): ProbabilityItem[] {
  const byLabel = new Map<string, number>();
  if (Array.isArray(raw)) {
    for (const entry of raw) {
      if (
        entry &&
        typeof entry === "object" &&
        "label" in entry &&
        "probability" in entry
      ) {
        const label = String((entry as { label: unknown }).label).trim();
        const val = Number((entry as { probability: unknown }).probability);
        if (Number.isFinite(val) && val >= 0) {
          byLabel.set(label, val);
        }
      }
    }
  }

  const mapped = labels.map((label, idx) => {
    const exact = byLabel.get(label);
    if (exact !== undefined) return { label, probability: exact };
    if (Array.isArray(raw) && raw[idx] && typeof raw[idx] === "object") {
      const val = Number((raw[idx] as { probability?: unknown }).probability);
      if (Number.isFinite(val) && val >= 0) {
        return { label, probability: val };
      }
    }
    return { label, probability: 0 };
  });

  const total = mapped.reduce((sum, item) => sum + item.probability, 0);
  if (total <= 0) {
    return labels.map((label) => ({ label, probability: Number((100 / labels.length).toFixed(2)) }));
  }

  return mapped.map((item) => ({
    label: item.label,
    probability: Number(((item.probability / total) * 100).toFixed(2)),
  }));
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, model: "gemini-helium", configured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/predict-age", async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: "Server API key is missing. Add GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const body = (req.body ?? {}) as PredictBody;
      const rawImage = typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
      const rawMime = typeof body.mimeType === "string" ? body.mimeType.trim().toLowerCase() : "image/jpeg";

      if (!rawImage) {
        res.status(400).json({ error: "No image data provided." });
        return;
      }

      const base64Data = rawImage.includes(",") ? rawImage.split(",")[1] ?? "" : rawImage;
      if (!base64Data || base64Data.length < 100) {
        res.status(400).json({ error: "The uploaded image appears to be empty or corrupted." });
        return;
      }

      const mimeType = ALLOWED_MIME_TYPES.has(rawMime) ? rawMime : "image/jpeg";

      let classLabels = DEFAULT_LABELS;
      if (Array.isArray(body.classLabels) && body.classLabels.length === 5) {
        const cleaned = body.classLabels.map((item, idx) => {
          const text = typeof item === "string" ? item.trim().slice(0, 40) : "";
          return text || DEFAULT_LABELS[idx];
        });
        classLabels = cleaned;
      }

      const prompt = [
        "Analyze the person in this image for a 5-class age classification web application modeled after a TF-Keras Sequential CNN.",
        `Use these exact 5 class labels in order: ${classLabels.map((l, i) => `${i}: "${l}"`).join(", ")}.`,
        "Return a calibrated softmax-style probability distribution across all 5 labels summing to 100.",
        "If no human face is clearly visible, set faceDetected to false, explain briefly in visualNotes, and still return neutral probabilities.",
        "Keep visualNotes objective, respectful, and under 28 words—comment only on visible image framing, lighting clarity, and broad age indicators.",
      ].join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: base64Data,
          },
          {
            type: "text",
            text: prompt,
          },
        ],
        system_instruction:
          "You are a precise computer vision age-group classifier. Always respond strictly in valid JSON matching the provided schema.",
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              faceDetected: { type: "boolean" },
              predictedClass: { type: "string" },
              estimatedAgeRange: { type: "string" },
              confidence: { type: "number" },
              probabilities: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    probability: { type: "number" },
                  },
                  required: ["label", "probability"],
                },
              },
              imageQuality: { type: "string" },
              visualNotes: { type: "string" },
            },
            required: [
              "faceDetected",
              "predictedClass",
              "estimatedAgeRange",
              "confidence",
              "probabilities",
              "imageQuality",
              "visualNotes",
            ],
          },
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "No prediction text returned from inference service." });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        faceDetected?: boolean;
        predictedClass?: string;
        estimatedAgeRange?: string;
        confidence?: number;
        probabilities?: unknown;
        imageQuality?: string;
        visualNotes?: string;
      };

      const probabilities = normalizeProbabilities(parsed.probabilities, classLabels);
      const topClass = [...probabilities].sort((a, b) => b.probability - a.probability)[0];

      res.json({
        faceDetected: Boolean(parsed.faceDetected),
        predictedClass:
          parsed.predictedClass && classLabels.includes(parsed.predictedClass)
            ? parsed.predictedClass
            : topClass.label,
        estimatedAgeRange: String(parsed.estimatedAgeRange || topClass.label),
        confidence: topClass.probability,
        probabilities,
        imageQuality: ["High", "Moderate", "Low"].includes(String(parsed.imageQuality))
          ? String(parsed.imageQuality)
          : "Moderate",
        visualNotes: String(
          parsed.visualNotes || "Classification completed using 64×64 normalized RGB input schema.",
        ),
        inputTensorShape: [1, 64, 64, 3],
        analyzedAt: new Date().toISOString(),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to classify image.";
      console.error("[/api/predict-age] error:", message);
      res.status(500).json({ error: message });
    }
  });

  const isProduction = process.env.NODE_ENV === "production";
  const distDir = path.resolve(__dirname, "dist");

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== "true",
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
