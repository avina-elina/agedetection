import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  Camera,
  Download,
  Loader2,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { DEFAULT_CLASS_LABELS } from "../data/notebookData";

export interface ProbabilityEntry {
  label: string;
  probability: number;
}

export interface PredictionResult {
  faceDetected: boolean;
  predictedClass: string;
  estimatedAgeRange: string;
  confidence: number;
  probabilities: ProbabilityEntry[];
  imageQuality: string;
  visualNotes: string;
  inputTensorShape: number[];
  analyzedAt: string;
}

interface SavedScan {
  id: string;
  thumbnail: string;
  result: PredictionResult;
}

interface TensorStats {
  min: number;
  max: number;
  meanR: number;
  meanG: number;
  meanB: number;
  originalWidth: number;
  originalHeight: number;
}

const STORAGE_KEY = "lily-age-recent-scans-v1";

function loadRecentScans(): SavedScan[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveRecentScans(scans: SavedScan[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scans.slice(0, 6)));
  } catch {
    // Ignore storage quota failures
  }
}

export function AgeDetectionStudio({
  externalTriggerCount,
}: {
  externalTriggerCount: number;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [tensorStats, setTensorStats] = useState<TensorStats | null>(null);
  const [classLabels, setClassLabels] = useState<string[]>(DEFAULT_CLASS_LABELS);
  const [editingLabels, setEditingLabels] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [recentScans, setRecentScans] = useState<SavedScan[]>(() => loadRecentScans());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const tensorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Trigger file picker when header CTA is clicked
  useEffect(() => {
    if (externalTriggerCount > 0) {
      fileInputRef.current?.click();
    }
  }, [externalTriggerCount]);

  // Draw the exact 64x64 RGB normalized tensor preview matching the Keras notebook
  const renderTensorPreview = useCallback((dataUrl: string) => {
    const img = new Image();
    img.onload = () => {
      const canvas = tensorCanvasRef.current;
      if (!canvas) return;
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, 64, 64);

      const pixels = ctx.getImageData(0, 0, 64, 64).data;
      let minVal = 1;
      let maxVal = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      const count = 64 * 64;

      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i] / 255;
        const g = pixels[i + 1] / 255;
        const b = pixels[i + 2] / 255;
        sumR += r;
        sumG += g;
        sumB += b;
        minVal = Math.min(minVal, r, g, b);
        maxVal = Math.max(maxVal, r, g, b);
      }

      setTensorStats({
        min: minVal,
        max: maxVal,
        meanR: sumR / count,
        meanG: sumG / count,
        meanB: sumB / count,
        originalWidth: img.naturalWidth,
        originalHeight: img.naturalHeight,
      });
    };
    img.src = dataUrl;
  }, []);

  useEffect(() => {
    if (imageUrl) {
      renderTensorPreview(imageUrl);
    } else {
      setTensorStats(null);
    }
  }, [imageUrl, renderTensorPreview]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const loadFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) {
        setError("Please select a JPEG, PNG, or WebP image file.");
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        setError("Image must be smaller than 8 MB.");
        return;
      }

      stopCamera();
      setError(null);
      setResult(null);
      setMimeType(file.type || "image/jpeg");

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    },
    [stopCamera],
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) loadFile(file);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) loadFile(file);
  };

  const startCamera = async () => {
    setCameraError(null);
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Camera access is not available in this browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setCameraError("Camera permission was denied or no webcam was found.");
    }
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setMimeType("image/jpeg");
    setImageUrl(dataUrl);
    setResult(null);
    setError(null);
    stopCamera();
  };

  const makeThumbnail = (sourceUrl: string): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 96;
        c.height = 96;
        const ctx = c.getContext("2d");
        if (!ctx) {
          resolve(sourceUrl);
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 96, 96);
        resolve(c.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve(sourceUrl);
      img.src = sourceUrl;
    });

  const handleAnalyze = async () => {
    if (!imageUrl) {
      setError("Upload a photo or capture a camera frame first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/predict-age", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: imageUrl,
          mimeType,
          classLabels,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || `Request failed (${response.status})`);
      }

      const prediction = data as PredictionResult;
      setResult(prediction);

      const thumb = await makeThumbnail(imageUrl);
      const nextScan: SavedScan = {
        id: `${Date.now()}`,
        thumbnail: thumb,
        result: prediction,
      };
      setRecentScans((prev) => {
        const updated = [nextScan, ...prev].slice(0, 6);
        saveRecentScans(updated);
        return updated;
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to analyze the image right now.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `age-prediction-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    stopCamera();
    setImageUrl(null);
    setResult(null);
    setError(null);
    setCameraError(null);
  };

  const handleLabelChange = (index: number, value: string) => {
    setClassLabels((prev) => prev.map((lbl, idx) => (idx === index ? value : lbl)));
  };

  return (
    <section
      id="studio"
      className="relative border-b border-[#1E1014] bg-black py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs tracking-wide text-[#B5A3A6]">
              Inference Studio
            </p>
            <h2
              className="font-display mt-3 text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] text-[#FAF4F4]"
              style={{ textWrap: "balance" }}
            >
              Classify age distribution from a portrait.
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setEditingLabels((prev) => !prev)}
            className="self-start whitespace-nowrap shrink-0 text-sm text-[#D6C3C7] underline decoration-[#59212D] underline-offset-8 transition-colors hover:text-white hover:decoration-[#9E2A3B] md:self-auto"
          >
            {editingLabels ? "Done editing labels" : "Edit 5 class labels"}
          </button>
        </div>

        {/* Editable LabelEncoder class names */}
        {editingLabels && (
          <div className="mb-8 rounded-lg border border-[#2B161C] bg-[#0B0608] p-5">
            <p className="mb-3 text-xs text-[#BCA7AD]">
              Match the exact folder names used by{" "}
              <span className="font-mono text-[#F2E9E9]">LabelEncoder()</span>{" "}
              in your <span className="font-mono text-[#F2E9E9]">age_detection/</span> dataset.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {classLabels.map((label, idx) => (
                <label key={idx} className="block">
                  <span className="mb-1 block font-mono text-[11px] tabular-nums text-[#9F8B90]">
                    Class {idx}
                  </span>
                  <input
                    type="text"
                    value={label}
                    maxLength={36}
                    onChange={(e) => handleLabelChange(idx, e.target.value)}
                    className="w-full rounded-md border border-[#321B22] bg-black px-3 py-2 text-xs text-[#F6EEEE] focus:border-[#9E2A3B] focus:outline-none"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          {/* Left column: Input Stage & Live 64x64 Tensor Preview */}
          <div className="flex flex-col rounded-xl border border-[#28151B] bg-[#090506] p-6 lg:col-span-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />

            {cameraActive ? (
              <div className="relative overflow-hidden rounded-lg border border-[#3A1C25] bg-black">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="flex items-center justify-between gap-3 border-t border-[#261419] bg-[#0B0608] p-4">
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#381C24] px-3.5 py-2 text-xs font-medium text-[#D6C3C7] transition-colors hover:border-[#722F37] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="button"
                    onClick={captureFrame}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#8B1E3F] px-4 py-2 text-xs font-medium text-[#FDF7F7] transition-colors hover:bg-[#A6244B]"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Capture Frame</span>
                  </button>
                </div>
              </div>
            ) : imageUrl ? (
              <div className="relative overflow-hidden rounded-lg border border-[#311920] bg-black">
                <img
                  src={imageUrl}
                  alt="Selected portrait ready for age detection"
                  className="aspect-[4/3] w-full object-contain bg-black"
                />
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Remove selected image"
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#3B1E26] bg-black/85 text-[#E5D7D9] transition-colors hover:border-[#9E2A3B] hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex min-h-[300px] flex-1 flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center transition-colors ${
                  isDragging
                    ? "border-[#A6244B] bg-[#18080D]"
                    : "border-[#381C24] bg-black/70 hover:border-[#6B2736]"
                }`}
              >
                <Upload className="h-7 w-7 text-[#9E2A3B]" aria-hidden="true" />
                <p className="mt-4 text-sm font-medium text-[#F5EEEE]">
                  Drop a portrait image here
                </p>
                <p className="mt-1.5 text-xs text-[#A89499]">
                  JPEG, PNG, or WebP · Max 8 MB
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1D0D12] border border-[#4D1E2A] px-4 py-2 text-xs font-medium text-[#F6EEEE] transition-colors hover:border-[#8B1E3F] hover:bg-[#2A1118]"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Browse File</span>
                  </button>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#321920] bg-transparent px-4 py-2 text-xs font-medium text-[#D9C7CB] transition-colors hover:border-[#722F37] hover:text-white"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Use Camera</span>
                  </button>
                </div>
              </div>
            )}

            {cameraError && (
              <p className="mt-3 text-xs text-[#F29CB0]" role="alert">
                {cameraError}
              </p>
            )}

            {/* Live 64x64 RGB Normalized Tensor Preview */}
            <div className="mt-6 border-t border-[#221217] pt-5">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-[#361A22] bg-black">
                  {imageUrl ? (
                    <canvas
                      ref={tensorCanvasRef}
                      width={64}
                      height={64}
                      className="h-full w-full"
                      style={{ imageRendering: "pixelated" }}
                      aria-label="64 by 64 normalized RGB input tensor preview"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#7D666B]">
                      64×64
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#EDE2E4]">
                    Preprocessed Input Tensor
                  </p>
                  {tensorStats ? (
                    <p className="mt-1 font-mono text-[11px] tabular-nums leading-relaxed text-[#B5A3A6]">
                      Shape (1, 64, 64, 3) · Range [{tensorStats.min.toFixed(2)},{" "}
                      {tensorStats.max.toFixed(2)}] · Src {tensorStats.originalWidth}×
                      {tensorStats.originalHeight}
                      <br />
                      RGB Mean ({tensorStats.meanR.toFixed(2)},{" "}
                      {tensorStats.meanG.toFixed(2)}, {tensorStats.meanB.toFixed(2)})
                    </p>
                  ) : (
                    <p className="mt-1 font-mono text-[11px] text-[#8F7C81]">
                      Waiting for image · resize(64,64) → RGB → pixel / 255.0
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                disabled={!imageUrl || loading}
                onClick={handleAnalyze}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-md bg-[#8B1E3F] px-5 py-2.5 text-sm font-medium text-[#FDF7F7] transition-colors hover:bg-[#A6244B] disabled:cursor-not-allowed disabled:bg-[#2A141A] disabled:text-[#8E767C]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Analyzing Image...</span>
                  </>
                ) : (
                  <span>Analyze Age</span>
                )}
              </button>

              {imageUrl && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-[#331A22] px-4 py-2.5 text-xs font-medium text-[#DAC9CD] transition-colors hover:border-[#722F37] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Replace</span>
                </button>
              )}
            </div>
          </div>

          {/* Right column: Softmax Prediction Output */}
          <div className="flex flex-col justify-between rounded-xl border border-[#28151B] bg-[#090506] p-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between border-b border-[#221217] pb-4">
                <h3 className="font-display text-2xl font-medium text-[#FAF4F4]">
                  Prediction Output
                </h3>
                {result && (
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 text-xs text-[#CBB7BC] transition-colors hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Export JSON</span>
                  </button>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-6 rounded-lg border border-[#6C2133] bg-[#1C080E] p-4 text-sm text-[#F4CDD5]"
                >
                  {error}
                </div>
              )}

              {loading && (
                <div className="flex min-h-[300px] flex-col items-center justify-center py-12 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#B03045]" aria-hidden="true" />
                  <p className="mt-4 text-sm text-[#E9DCDD]">
                    Evaluating 5-class age probabilities...
                  </p>
                  <p className="mt-1 font-mono text-xs text-[#9C888D]">
                    Input tensor (1, 64, 64, 3)
                  </p>
                </div>
              )}

              {!loading && !result && !error && (
                <div className="flex min-h-[300px] flex-col items-center justify-center py-12 text-center">
                  <p className="font-display text-2xl text-[#E3D4D7]">
                    Ready to classify
                  </p>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#A18D92]">
                    Select a portrait image on the left and click Analyze Age to
                    generate the 5-class softmax breakdown.
                  </p>
                </div>
              )}

              {!loading && result && (
                <div className="mt-6">
                  {!result.faceDetected && (
                    <p className="mb-4 rounded-md border border-[#5D2936] bg-[#180A0F] px-3.5 py-2.5 text-xs text-[#E8C5CD]">
                      No clear human face detected — probabilities reflect low
                      visual certainty.
                    </p>
                  )}

                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#A89499]">Predicted Class</p>
                      <p className="font-display mt-1 text-4xl font-semibold text-[#FAF4F4]">
                        {result.predictedClass}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-[#A89499]">Confidence</p>
                      <p className="font-mono mt-1 text-3xl font-semibold tabular-nums text-[#E9B5BF]">
                        {result.confidence.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-[#B5A3A6]">
                    <span>Estimated range: {result.estimatedAgeRange}</span>
                    <span aria-hidden="true" className="mx-2 text-[#722F37]">·</span>
                    <span>Quality: {result.imageQuality}</span>
                  </p>

                  {/* 5-class Softmax distribution bars */}
                  <div className="mt-7 space-y-4">
                    <p className="text-xs text-[#A89499]">
                      5-Class Softmax Distribution
                    </p>
                    {result.probabilities.map((entry) => {
                      const isWinner = entry.label === result.predictedClass;
                      const width = Math.max(0, Math.min(100, entry.probability));
                      return (
                        <div key={entry.label}>
                          <div className="mb-1.5 flex items-center justify-between text-xs">
                            <span
                              className={
                                isWinner
                                  ? "font-medium text-[#FAF4F4]"
                                  : "text-[#C5B4B9]"
                              }
                            >
                              {entry.label}
                            </span>
                            <span className="font-mono tabular-nums text-[#E2D3D6]">
                              {entry.probability.toFixed(2)}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-sm bg-[#1A0D12]">
                            <div
                              className={`h-full rounded-sm transition-transform duration-500 origin-left ${
                                isWinner ? "bg-[#A6244B]" : "bg-[#53212D]"
                              }`}
                              style={{ width: `${width}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-7 border-t border-[#221217] pt-4">
                    <p className="text-xs text-[#A89499]">Visual Notes</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#D8C8CC]">
                      {result.visualNotes}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <p className="mt-6 border-t border-[#1D0F14] pt-4 text-[11px] leading-relaxed text-[#927E83]">
              Live predictions run through the server-side{" "}
              <span className="font-mono text-[#BDAAB0]">/api/predict-age</span>{" "}
              Node.js endpoint using your 5-class softmax schema—ready for Vercel
              with zero Python or model-weight uploads required.
            </p>
          </div>
        </div>

        {/* Recent local scans history */}
        {recentScans.length > 0 && (
          <div className="mt-10 border-t border-[#1F1015] pt-8">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs text-[#B5A3A6]">
                Recent Scans (Saved in this browser)
              </p>
              <button
                type="button"
                onClick={() => {
                  setRecentScans([]);
                  saveRecentScans([]);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#A89499] transition-colors hover:text-[#F4CDD5]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {recentScans.map((scan) => (
                <button
                  key={scan.id}
                  type="button"
                  onClick={() => {
                    setResult(scan.result);
                    setError(null);
                  }}
                  className="group overflow-hidden rounded-lg border border-[#27141A] bg-[#0A0507] text-left transition-colors hover:border-[#722F37]"
                >
                  <img
                    src={scan.thumbnail}
                    alt={`Previous scan predicted as ${scan.result.predictedClass}`}
                    className="aspect-square w-full object-cover"
                  />
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-[#F2E9E9]">
                      {scan.result.predictedClass}
                    </p>
                    <p className="font-mono mt-0.5 text-[11px] tabular-nums text-[#B09CA1]">
                      {scan.result.confidence.toFixed(1)}%
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
