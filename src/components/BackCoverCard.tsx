import { useState } from "react";
import { RotateCw } from "lucide-react";
import { BACK_COVER_LILY_IMAGE, MODEL_SUMMARY } from "../data/notebookData";
import { WineStarfield } from "./WineStarfield";

export function BackCoverCard() {
  // Show the Back Cover first so the black glowing lily + wine-red stars take center stage
  const [showFront, setShowFront] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="cover"
      className="relative overflow-hidden border-b border-[#1E1014] bg-black py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs tracking-wide text-[#B5A3A6]">
              Cover Edition
            </p>
            <h2
              className="font-display mt-3 text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] text-[#FAF4F4]"
              style={{ textWrap: "balance" }}
            >
              Black back cover with glowing red-and-white lily.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-[#C9B9BD]">
              The reverse cover sets the visual identity for the deployment: a
              pure obsidian black field accented by wine-red starlight and a
              luminous crimson-and-white lily radiating soft botanical warmth.
            </p>

            <dl className="mt-8 divide-y divide-[#221318] border-y border-[#221318] text-sm">
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[#A8969B]">Source Notebook</dt>
                <dd className="font-mono text-xs text-[#F2E9E9]">
                  {MODEL_SUMMARY.notebookName}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[#A8969B]">Saved Artifact</dt>
                <dd className="font-mono text-xs text-[#F2E9E9]">
                  {MODEL_SUMMARY.fileName}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[#A8969B]">Input Tensor</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F2E9E9]">
                  {MODEL_SUMMARY.inputShape}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <dt className="text-[#A8969B]">Total Parameters</dt>
                <dd className="font-mono text-xs tabular-nums text-[#F2E9E9]">
                  {MODEL_SUMMARY.totalParams.toLocaleString()}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setShowFront((prev) => !prev)}
              className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#4C1A24] bg-[#0B0608] px-5 py-2.5 text-sm font-medium text-[#F6EEEE] transition-colors hover:border-[#8B1E3F] hover:bg-[#170A0E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A3B]"
            >
              <RotateCw className="h-4 w-4 text-[#C64B63]" aria-hidden="true" />
              <span>{showFront ? "Flip to Back Cover" : "Flip to Front Cover"}</span>
            </button>
          </div>

          <div className="flex justify-center lg:col-span-7 lg:justify-end">
            <div className="flip-perspective w-full max-w-[390px]">
              <div className={`flip-inner aspect-[3/4] w-full ${showFront ? "is-flipped" : ""}`}>
                {/* Back Cover Face (default visible) */}
                <div
                  role="region"
                  aria-label="Back cover artwork with glowing red and white lily and wine-red stars"
                  className="flip-face absolute inset-0 overflow-hidden rounded-xl border border-[#3B1721] bg-black shadow-[0_0_70px_rgba(114,47,55,0.28)]"
                >
                  {/* Layered ruby-white glow radiating behind the lily */}
                  <div
                    aria-hidden="true"
                    className="lily-glow-halo pointer-events-none absolute left-1/2 top-[44%] h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(246, 238, 238, 0.24) 0%, rgba(168, 38, 60, 0.5) 38%, rgba(92, 17, 36, 0.2) 62%, rgba(0, 0, 0, 0) 78%)",
                    }}
                  />

                  <WineStarfield density="cover" className="z-10" />

                  {!imageError ? (
                    <img
                      src={BACK_COVER_LILY_IMAGE}
                      alt="Centered glowing red and white lily blossom on pitch black back cover with wine-red stars"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="lily-image-glow relative z-10 h-full w-full object-cover object-center mix-blend-lighten"
                    />
                  ) : (
                    <div className="relative z-10 flex h-full w-full items-center justify-center bg-black">
                      <div className="h-44 w-44 rounded-full bg-gradient-to-br from-[#F6EEEE]/30 via-[#8B1E3F]/50 to-transparent blur-2xl" />
                    </div>
                  )}

                  {/* Subtle hairline border inside cover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 z-20 rounded-lg border border-[#722F37]/35"
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black via-black/75 to-transparent px-7 pb-7 pt-16 text-center">
                    <p className="font-display text-xl tracking-wide text-[#FAF4F4]">
                      Lily Age Detection
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] tabular-nums tracking-wider text-[#BFA8AE]">
                      64×64 RGB · 5-Class Softmax
                    </p>
                  </div>
                </div>

                {/* Front Cover Face */}
                <div
                  role="region"
                  aria-label="Front cover technical summary"
                  className="flip-face flip-face-back absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border border-[#3B1721] bg-[#070405] p-9"
                >
                  <WineStarfield density="cover" className="opacity-45" />

                  <div className="relative z-10">
                    <p className="font-mono text-[11px] tracking-wider text-[#B5989F]">
                      TensorFlow / Keras
                    </p>
                    <h3 className="font-display mt-6 text-4xl font-medium leading-[1.06] text-[#FAF4F4]">
                      Age Detection Monograph
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#C6B5BA]">
                      Three stacked 5×5 convolutional blocks with batch
                      normalization, dropout regularization, and global average
                      pooling producing five normalized age probabilities.
                    </p>
                  </div>

                  <div className="relative z-10 border-t border-[#2A161C] pt-5">
                    <div className="grid grid-cols-2 gap-5 font-mono text-xs tabular-nums">
                      <div>
                        <p className="text-[#9E8B90]">Conv Filters</p>
                        <p className="mt-1 text-[#F6EEEE]">64 → 128 → 256</p>
                      </div>
                      <div>
                        <p className="text-[#9E8B90]">Epochs Logged</p>
                        <p className="mt-1 text-[#F6EEEE]">31 / 100</p>
                      </div>
                      <div>
                        <p className="text-[#9E8B90]">Best Val Loss</p>
                        <p className="mt-1 text-[#F6EEEE]">1.6169</p>
                      </div>
                      <div>
                        <p className="text-[#9E8B90]">Deploy Target</p>
                        <p className="mt-1 text-[#F6EEEE]">GitHub + Vercel</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
