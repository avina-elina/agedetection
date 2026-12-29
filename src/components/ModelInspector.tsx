import { useState, type MouseEvent } from "react";
import {
  MODEL_LAYERS,
  MODEL_SUMMARY,
  TRAINING_HISTORY,
  type EpochMetric,
  type ModelLayerSpec,
} from "../data/notebookData";

type ChartMode = "loss" | "accuracy";

export function ModelInspector() {
  const [selectedLayer, setSelectedLayer] = useState<ModelLayerSpec>(MODEL_LAYERS[9]);
  const [chartMode, setChartMode] = useState<ChartMode>("loss");
  const [hoveredEpoch, setHoveredEpoch] = useState<EpochMetric | null>(null);

  // SVG chart dimensions
  const width = 640;
  const height = 270;
  const padLeft = 52;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 38;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const maxEpoch = TRAINING_HISTORY.length;
  const yMin = 0;
  const yMax = chartMode === "loss" ? 4.2 : 0.5;

  const xPos = (epoch: number) =>
    padLeft + ((epoch - 1) / (maxEpoch - 1)) * innerW;

  const yPos = (value: number) =>
    padTop + innerH - ((value - yMin) / (yMax - yMin)) * innerH;

  const buildPath = (accessor: (d: EpochMetric) => number) =>
    TRAINING_HISTORY.map(
      (point, idx) =>
        `${idx === 0 ? "M" : "L"}${xPos(point.epoch).toFixed(2)},${yPos(
          accessor(point),
        ).toFixed(2)}`,
    ).join(" ");

  const trainPath = buildPath((d) => (chartMode === "loss" ? d.loss : d.accuracy));
  const valPath = buildPath((d) =>
    chartMode === "loss" ? d.valLoss : d.valAccuracy,
  );

  const yTicks =
    chartMode === "loss" ? [0, 1, 2, 3, 4] : [0, 0.1, 0.2, 0.3, 0.4, 0.5];
  const xTicks = [1, 5, 10, 15, 20, 25, 31];

  const handleSvgMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const relX = ((event.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(padLeft, Math.min(width - padRight, relX));
    const idx = Math.round(((clampedX - padLeft) / innerW) * (maxEpoch - 1));
    setHoveredEpoch(TRAINING_HISTORY[idx] ?? null);
  };

  const activePoint = hoveredEpoch ?? TRAINING_HISTORY[0];

  return (
    <section
      id="model"
      className="border-b border-[#1E1014] bg-black py-24"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs tracking-wide text-[#B5A3A6]">
            Notebook Inspection · {MODEL_SUMMARY.notebookName}
          </p>
          <h2
            className="font-display mt-3 text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] text-[#FAF4F4]"
            style={{ textWrap: "balance" }}
          >
            Sequential CNN architecture and recorded training run.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#C4B4B8]">
            Exact layer shapes, parameter counts, and the 31-epoch history
            captured from your attached Keras notebook before saving{" "}
            <span className="font-mono text-[#F2E9E9]">age_model.keras</span>.
          </p>
        </div>

        {/* Clean 4-column summary strip */}
        <div className="mb-12 grid grid-cols-2 gap-6 border-y border-[#221217] py-6 md:grid-cols-4">
          <div>
            <p className="text-xs text-[#A38F94]">Total Parameters</p>
            <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#FAF4F4]">
              {MODEL_SUMMARY.totalParams.toLocaleString()}
            </p>
            <p className="font-mono mt-1 text-[11px] tabular-nums text-[#9B868B]">
              {MODEL_SUMMARY.trainableParams.toLocaleString()} trainable
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A38F94]">Best Val Loss</p>
            <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#FAF4F4]">
              {MODEL_SUMMARY.bestValLoss.toFixed(4)}
            </p>
            <p className="mt-1 text-[11px] text-[#9B868B]">
              Restored from Epoch {MODEL_SUMMARY.bestEpoch}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A38F94]">Peak Train Accuracy</p>
            <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#FAF4F4]">
              {(MODEL_SUMMARY.peakTrainAcc * 100).toFixed(2)}%
            </p>
            <p className="mt-1 text-[11px] text-[#9B868B]">
              Recorded at Epoch 12
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A38F94]">Peak Val Accuracy</p>
            <p className="font-mono mt-1.5 text-2xl font-semibold tabular-nums text-[#FAF4F4]">
              {(MODEL_SUMMARY.peakValAcc * 100).toFixed(2)}%
            </p>
            <p className="mt-1 text-[11px] text-[#9B868B]">
              ~{MODEL_SUMMARY.approxValSamples} validation images
            </p>
          </div>
        </div>

        {/* Interactive Training History Curves */}
        <div className="mb-14 rounded-xl border border-[#28151B] bg-[#090506] p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-medium text-[#FAF4F4]">
                Training Curves (Epochs 1–31)
              </h3>
              <p className="mt-1 text-xs text-[#A9959A]">
                Hover over the chart to read exact epoch metrics and learning rate decay.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-md border border-[#2C171E] bg-black p-1">
              <button
                type="button"
                onClick={() => setChartMode("loss")}
                className={`whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  chartMode === "loss"
                    ? "bg-[#8B1E3F] text-white"
                    : "text-[#BFAAB0] hover:text-white"
                }`}
              >
                Loss
              </button>
              <button
                type="button"
                onClick={() => setChartMode("accuracy")}
                className={`whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  chartMode === "accuracy"
                    ? "bg-[#8B1E3F] text-white"
                    : "text-[#BFAAB0] hover:text-white"
                }`}
              >
                Accuracy
              </button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full cursor-crosshair select-none"
                onMouseMove={handleSvgMove}
                onMouseLeave={() => setHoveredEpoch(null)}
                role="img"
                aria-label={`Dual-line ${chartMode} chart over 31 training epochs`}
              >
                {/* Horizontal gridlines */}
                {yTicks.map((tick) => (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={yPos(tick)}
                      x2={width - padRight}
                      y2={yPos(tick)}
                      stroke="#221217"
                      strokeWidth={1}
                    />
                    <text
                      x={padLeft - 10}
                      y={yPos(tick) + 4}
                      textAnchor="end"
                      fill="#9D888D"
                      fontSize="11"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {chartMode === "accuracy" ? `${Math.round(tick * 100)}%` : tick.toFixed(1)}
                    </text>
                  </g>
                ))}

                {/* X-axis epoch ticks */}
                {xTicks.map((epoch) => (
                  <text
                    key={epoch}
                    x={xPos(epoch)}
                    y={height - 12}
                    textAnchor="middle"
                    fill="#9D888D"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    E{epoch}
                  </text>
                ))}

                {/* Training curve (white pearl) */}
                <path
                  d={trainPath}
                  fill="none"
                  stroke="#F4EAEA"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />

                {/* Validation curve (crimson wine dashed) */}
                <path
                  d={valPath}
                  fill="none"
                  stroke="#C93B5A"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  strokeLinejoin="round"
                />

                {/* Active crosshair marker */}
                <line
                  x1={xPos(activePoint.epoch)}
                  y1={padTop}
                  x2={xPos(activePoint.epoch)}
                  y2={height - padBottom}
                  stroke="#5E2634"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <circle
                  cx={xPos(activePoint.epoch)}
                  cy={yPos(
                    chartMode === "loss" ? activePoint.loss : activePoint.accuracy,
                  )}
                  r={4.5}
                  fill="#F4EAEA"
                  stroke="#000000"
                  strokeWidth={1.5}
                />
                <circle
                  cx={xPos(activePoint.epoch)}
                  cy={yPos(
                    chartMode === "loss"
                      ? activePoint.valLoss
                      : activePoint.valAccuracy,
                  )}
                  r={4.5}
                  fill="#C93B5A"
                  stroke="#000000"
                  strokeWidth={1.5}
                />
              </svg>

              <div className="mt-2 flex flex-wrap items-center gap-6 px-2 text-xs text-[#C7B6BA]">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-0.5 w-5 bg-[#F4EAEA]" aria-hidden="true" />
                  Training {chartMode}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-block h-0.5 w-5 border-t-2 border-dashed border-[#C93B5A]"
                    aria-hidden="true"
                  />
                  Validation {chartMode}
                </span>
              </div>
            </div>

            {/* Active Epoch Readout */}
            <div className="flex flex-col justify-between rounded-lg border border-[#241318] bg-black p-5 lg:col-span-3">
              <div>
                <p className="font-mono text-xs tabular-nums text-[#C93B5A]">
                  Epoch {activePoint.epoch} / 31
                </p>
                <dl className="mt-4 space-y-3 font-mono text-xs tabular-nums">
                  <div className="flex justify-between">
                    <dt className="text-[#9E8B90]">Train Loss</dt>
                    <dd className="text-[#F6EEEE]">{activePoint.loss.toFixed(4)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9E8B90]">Val Loss</dt>
                    <dd className="text-[#E7A2B1]">{activePoint.valLoss.toFixed(4)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9E8B90]">Train Acc</dt>
                    <dd className="text-[#F6EEEE]">
                      {(activePoint.accuracy * 100).toFixed(2)}%
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#9E8B90]">Val Acc</dt>
                    <dd className="text-[#E7A2B1]">
                      {(activePoint.valAccuracy * 100).toFixed(2)}%
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#201116] pt-3">
                    <dt className="text-[#9E8B90]">LR</dt>
                    <dd className="text-[#D6C3C7]">
                      {activePoint.learningRate.toExponential(0)}
                    </dd>
                  </div>
                </dl>
              </div>
              <p className="mt-5 text-[11px] leading-relaxed text-[#A18D92]">
                Because <span className="font-mono text-[#D5C3C7]">val_loss</span>{" "}
                climbed after Epoch 1, ReduceLROnPlateau cut learning rate down to{" "}
                <span className="font-mono text-[#D5C3C7]">1e-12</span> before
                EarlyStopping halted at Epoch 31.
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Layer Inspector */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="overflow-x-auto rounded-xl border border-[#28151B] bg-[#090506] lg:col-span-8">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#251319] text-[#A89499]">
                  <th className="px-4 py-3 font-medium">Layer</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Output Shape</th>
                  <th className="px-4 py-3 text-right font-medium">Params</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D0F14] font-mono tabular-nums">
                {MODEL_LAYERS.map((layer) => {
                  const active = layer.id === selectedLayer.id;
                  return (
                    <tr
                      key={layer.id}
                      onClick={() => setSelectedLayer(layer)}
                      className={`cursor-pointer transition-colors ${
                        active
                          ? "bg-[#220B12] text-[#FAF4F4]"
                          : "text-[#D4C3C7] hover:bg-[#13090C]"
                      }`}
                    >
                      <td className="px-4 py-2.5">{layer.name}</td>
                      <td className="px-4 py-2.5 font-sans text-[#BEAAB0]">
                        {layer.type}
                      </td>
                      <td className="px-4 py-2.5">{layer.outputShape}</td>
                      <td className="px-4 py-2.5 text-right">
                        {layer.params.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div className="rounded-xl border border-[#28151B] bg-[#090506] p-6">
              <p className="text-xs text-[#C93B5A]">{selectedLayer.stage}</p>
              <h3 className="font-mono mt-1.5 text-lg font-medium text-[#FAF4F4]">
                {selectedLayer.name}
              </h3>
              <p className="mt-1 text-xs text-[#B5A3A6]">{selectedLayer.type}</p>

              <p className="mt-5 font-mono text-[11px] leading-relaxed text-[#E3D3D6] break-words">
                {selectedLayer.config}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#C9B9BD]">
                {selectedLayer.notes}
              </p>

              <dl className="mt-6 space-y-2.5 border-t border-[#221217] pt-4 font-mono text-xs tabular-nums">
                <div className="flex justify-between">
                  <dt className="text-[#9E8B90]">Output Tensor</dt>
                  <dd className="text-[#F6EEEE]">{selectedLayer.outputShape}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9E8B90]">Trainable</dt>
                  <dd className="text-[#F6EEEE]">
                    {selectedLayer.trainableParams.toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#9E8B90]">Non-trainable</dt>
                  <dd className="text-[#F6EEEE]">
                    {selectedLayer.nonTrainableParams.toLocaleString()}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[#28151B] bg-[#090506] p-6">
              <h4 className="font-display text-xl font-medium text-[#FAF4F4]">
                Retraining Notes
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#C6B5BA]">
                <li>
                  Lower <span className="font-mono text-[#F2E9E9]">Dropout(0.7)</span>{" "}
                  to <span className="font-mono text-[#F2E9E9]">0.25–0.4</span> so
                  gradients flow steadily on small datasets.
                </li>
                <li>
                  Replace or expand the ~120 images with a balanced face dataset
                  and random horizontal flip / brightness augmentation.
                </li>
                <li>
                  Consider transfer learning (<span className="font-mono text-[#F2E9E9]">MobileNetV2</span>)
                  at 128×128 before exporting your next <span className="font-mono text-[#F2E9E9]">age_model.keras</span>.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
