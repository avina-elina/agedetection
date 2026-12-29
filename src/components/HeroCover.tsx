import { useState } from "react";
import { ArrowDownRight, RotateCw } from "lucide-react";
import { HERO_LILY_IMAGE } from "../data/notebookData";
import { WineStarfield } from "./WineStarfield";

interface HeroCoverProps {
  onStartDetection: () => void;
  onViewBackCover: () => void;
}

export function HeroCover({ onStartDetection, onViewBackCover }: HeroCoverProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[600px] items-center overflow-hidden bg-black border-b border-[#1E1014]"
    >
      {/* Pure black canvas ambient crimson-white glow behind the lily */}
      <div
        aria-hidden="true"
        className="lily-glow-halo pointer-events-none absolute right-[6%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(158, 42, 59, 0.42) 0%, rgba(114, 47, 55, 0.24) 36%, rgba(246, 238, 238, 0.08) 54%, rgba(0, 0, 0, 0) 74%)",
        }}
      />

      {/* Twinkling wine-red stars */}
      <WineStarfield density="hero" className="z-10" />

      {/* Generated glowing red-and-white lily on pure black */}
      {!imageError ? (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-0 w-full md:w-[78%] lg:w-[72%]">
          <img
            src={HERO_LILY_IMAGE}
            alt="Glowing red and white oriental lily on a pure black background with wine-red stars"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="lily-image-glow h-full w-full object-cover object-[72%_center] mix-blend-lighten"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-0 w-full md:w-[60%] bg-gradient-to-l from-[#3F101A]/70 via-[#16060A]/40 to-transparent"
        />
      )}

      {/* Measured contrast scrim protecting editorial text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-black via-black/78 to-transparent md:w-[68%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-black to-transparent"
      />

      <div className="relative z-20 mx-auto w-full max-w-6xl px-6 py-24 md:py-28">
        <div className="max-w-xl">
          <p className="mb-5 text-xs tracking-wide text-[#C4AEB3]">
            <span>TF-Keras Sequential CNN</span>
            <span aria-hidden="true" className="mx-2 text-[#722F37]">·</span>
            <span className="font-mono tabular-nums">64×64 RGB</span>
            <span aria-hidden="true" className="mx-2 text-[#722F37]">·</span>
            <span>5 Classes</span>
          </p>

          <h1
            className="font-display text-[clamp(2.75rem,5.2vw,4.5rem)] font-medium leading-[1.04] tracking-tight text-[#FAF4F4]"
            style={{ textWrap: "balance" }}
          >
            Age detection framed in velvet darkness and luminous bloom.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-[#CFC0C4]">
            Upload a portrait or capture a live frame to inspect the normalized
            64×64 tensor, review 5-class softmax probabilities, and export your
            Keras notebook directly to GitHub and Vercel.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onStartDetection}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#8B1E3F] px-6 py-3 text-sm font-medium text-[#FDF7F7] transition-colors hover:bg-[#A6244B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6EEEE]"
            >
              <span>Start Detection</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onViewBackCover}
              className="inline-flex min-h-[44px] items-center gap-2 text-sm text-[#DACBCF] underline decoration-[#722F37] underline-offset-8 transition-colors hover:text-white hover:decoration-[#B03045] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E2A3B]"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Back Cover</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
