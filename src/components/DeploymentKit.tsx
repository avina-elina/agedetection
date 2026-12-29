import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { DEPLOYMENT_FILES } from "../data/notebookData";

export function DeploymentKit() {
  const [activeId, setActiveId] = useState(DEPLOYMENT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    DEPLOYMENT_FILES.find((file) => file.id === activeId) ?? DEPLOYMENT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted iframe contexts
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = activeFile.filename.split("/").pop() || activeFile.filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="deploy" className="bg-black py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-12 max-w-2xl">
          <p className="text-xs tracking-wide text-[#B5A3A6]">
            GitHub + Vercel Deployment
          </p>
          <h2
            className="font-display mt-3 text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.1] text-[#FAF4F4]"
            style={{ textWrap: "balance" }}
          >
            Ship your Keras weights with modern npm tooling.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#C4B4B8]">
            Every file below is already included in this repository with React 19,
            Vite 8, Tailwind 4, and Node 22+ engine rules. Drop in your trained{" "}
            <span className="font-mono text-[#F2E9E9]">age_model.keras</span>{" "}
            and deploy straight from GitHub to Vercel.
          </p>
        </div>

        <div className="mb-10 grid gap-6 border-y border-[#221217] py-6 md:grid-cols-3">
          <div>
            <p className="font-mono text-xs text-[#C93B5A]">01.</p>
            <h3 className="mt-1.5 text-sm font-medium text-[#FAF4F4]">
              Push to GitHub
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B6A4A9]">
              Sync this workspace to a GitHub repository and add{" "}
              <span className="font-mono text-[#E7DADC]">age_model.keras</span> at
              the project root.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#C93B5A]">02.</p>
            <h3 className="mt-1.5 text-sm font-medium text-[#FAF4F4]">
              Import into Vercel
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B6A4A9]">
              Vercel detects <span className="font-mono text-[#E7DADC]">vercel.json</span>,
              builds the Vite bundle, and wires{" "}
              <span className="font-mono text-[#E7DADC]">api/predict.py</span> as a
              Python 3.12 function.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs text-[#C93B5A]">03.</p>
            <h3 className="mt-1.5 text-sm font-medium text-[#FAF4F4]">
              Or export to TF.js
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#B6A4A9]">
              Run <span className="font-mono text-[#E7DADC]">python export_tfjs.py</span>{" "}
              to run your weights directly inside the browser with zero cold starts.
            </p>
          </div>
        </div>

        {/* File Tabs + Code Viewer */}
        <div className="overflow-hidden rounded-xl border border-[#28151B] bg-[#090506]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#241318] px-4 py-3">
            <div className="flex flex-wrap items-center gap-1" role="tablist">
              {DEPLOYMENT_FILES.map((file) => {
                const active = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveId(file.id)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 font-mono text-xs transition-colors ${
                      active
                        ? "bg-[#8B1E3F] text-white"
                        : "text-[#BCA9AE] hover:bg-[#1A0D12] hover:text-white"
                    }`}
                  >
                    {file.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#321B22] px-3 py-1.5 text-xs text-[#DAC8CC] transition-colors hover:border-[#8B1E3F] hover:text-white"
              >
                {copiedId === activeFile.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E592A5]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#321B22] px-3 py-1.5 text-xs text-[#DAC8CC] transition-colors hover:border-[#8B1E3F] hover:text-white"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download</span>
              </button>
            </div>
          </div>

          <div className="border-b border-[#1D0F14] px-5 py-3 text-xs text-[#B3A0A5]">
            {activeFile.description}
          </div>

          <pre className="overflow-x-auto bg-black/90 p-5 font-mono text-xs leading-relaxed text-[#EBDFE1]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
