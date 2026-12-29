import { useState } from "react";
import { Header } from "./components/Header";
import { HeroCover } from "./components/HeroCover";
import { BackCoverCard } from "./components/BackCoverCard";
import { AgeDetectionStudio } from "./components/AgeDetectionStudio";
import { ModelInspector } from "./components/ModelInspector";
import { DeploymentKit } from "./components/DeploymentKit";

export default function App() {
  const [uploadTriggerCount, setUploadTriggerCount] = useState(0);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleAnalyzeClick = () => {
    scrollToSection("studio");
    window.setTimeout(() => {
      setUploadTriggerCount((count) => count + 1);
    }, 320);
  };

  return (
    <div className="min-h-screen bg-black text-[#F6EEEE]">
      <Header onAnalyzeClick={handleAnalyzeClick} />

      <main>
        <HeroCover
          onStartDetection={() => scrollToSection("studio")}
          onViewBackCover={() => scrollToSection("cover")}
        />
        <AgeDetectionStudio externalTriggerCount={uploadTriggerCount} />
        <BackCoverCard />
        <ModelInspector />
        <DeploymentKit />
      </main>

      <footer className="border-t border-[#1E1014] bg-black py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-xs text-[#9E8B90] sm:flex-row sm:items-center">
          <p className="font-display text-base text-[#E6D9DC]">
            Lily Age Detection
          </p>
          <p>
            <span>TF-Keras 64×64 RGB Architecture</span>
            <span aria-hidden="true" className="mx-2 text-[#722F37]">·</span>
            <span>Ready for GitHub &amp; Vercel</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
