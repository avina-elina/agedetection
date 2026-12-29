import type { CSSProperties } from "react";

interface StarSpec {
  id: number;
  x: string;
  y: string;
  size: number;
  color: string;
  duration: string;
  delay: string;
  variant: "four" | "five" | "dot";
  opacity: number;
}

const DEFAULT_STARS: StarSpec[] = [
  { id: 1, x: "6%", y: "14%", size: 15, color: "#8B1E3F", duration: "4.4s", delay: "0s", variant: "four", opacity: 0.78 },
  { id: 2, x: "14%", y: "38%", size: 10, color: "#722F37", duration: "5.2s", delay: "1.1s", variant: "five", opacity: 0.65 },
  { id: 3, x: "23%", y: "11%", size: 12, color: "#9E2A3B", duration: "3.9s", delay: "0.4s", variant: "four", opacity: 0.72 },
  { id: 4, x: "31%", y: "78%", size: 14, color: "#722F37", duration: "4.8s", delay: "1.8s", variant: "four", opacity: 0.6 },
  { id: 5, x: "42%", y: "18%", size: 8, color: "#A43448", duration: "3.6s", delay: "2.3s", variant: "dot", opacity: 0.7 },
  { id: 6, x: "49%", y: "86%", size: 11, color: "#8B1E3F", duration: "5.1s", delay: "0.9s", variant: "five", opacity: 0.58 },
  { id: 7, x: "56%", y: "9%", size: 16, color: "#722F37", duration: "4.3s", delay: "1.5s", variant: "four", opacity: 0.8 },
  { id: 8, x: "68%", y: "15%", size: 10, color: "#9E2A3B", duration: "4.7s", delay: "0.2s", variant: "five", opacity: 0.68 },
  { id: 9, x: "83%", y: "11%", size: 14, color: "#8B1E3F", duration: "3.8s", delay: "2.1s", variant: "four", opacity: 0.82 },
  { id: 10, x: "92%", y: "27%", size: 11, color: "#722F37", duration: "4.9s", delay: "0.7s", variant: "four", opacity: 0.7 },
  { id: 11, x: "90%", y: "72%", size: 13, color: "#9E2A3B", duration: "4.2s", delay: "1.3s", variant: "five", opacity: 0.68 },
  { id: 12, x: "10%", y: "81%", size: 12, color: "#8B1E3F", duration: "5.4s", delay: "2.5s", variant: "four", opacity: 0.64 },
  { id: 13, x: "38%", y: "32%", size: 6, color: "#722F37", duration: "3.5s", delay: "1.9s", variant: "dot", opacity: 0.55 },
  { id: 14, x: "76%", y: "84%", size: 9, color: "#8B1E3F", duration: "4.6s", delay: "0.5s", variant: "four", opacity: 0.62 },
  { id: 15, x: "21%", y: "64%", size: 7, color: "#A43448", duration: "4.1s", delay: "2.7s", variant: "dot", opacity: 0.6 },
  { id: 16, x: "61%", y: "76%", size: 13, color: "#722F37", duration: "4.5s", delay: "1.0s", variant: "four", opacity: 0.62 },
  { id: 17, x: "95%", y: "52%", size: 9, color: "#9E2A3B", duration: "3.7s", delay: "0.3s", variant: "four", opacity: 0.74 },
  { id: 18, x: "3%", y: "52%", size: 9, color: "#722F37", duration: "4.3s", delay: "1.6s", variant: "five", opacity: 0.6 },
];

const COMPACT_STARS: StarSpec[] = [
  { id: 101, x: "11%", y: "12%", size: 14, color: "#9E2A3B", duration: "4.2s", delay: "0s", variant: "four", opacity: 0.9 },
  { id: 102, x: "86%", y: "14%", size: 16, color: "#8B1E3F", duration: "3.8s", delay: "0.7s", variant: "four", opacity: 0.88 },
  { id: 103, x: "18%", y: "28%", size: 9, color: "#722F37", duration: "4.9s", delay: "1.4s", variant: "five", opacity: 0.78 },
  { id: 104, x: "78%", y: "29%", size: 10, color: "#9E2A3B", duration: "4.1s", delay: "0.3s", variant: "five", opacity: 0.75 },
  { id: 105, x: "9%", y: "66%", size: 12, color: "#8B1E3F", duration: "5.1s", delay: "1.1s", variant: "four", opacity: 0.82 },
  { id: 106, x: "89%", y: "62%", size: 13, color: "#9E2A3B", duration: "4.5s", delay: "1.8s", variant: "four", opacity: 0.84 },
  { id: 107, x: "24%", y: "81%", size: 11, color: "#722F37", duration: "4.3s", delay: "0.6s", variant: "five", opacity: 0.76 },
  { id: 108, x: "74%", y: "79%", size: 12, color: "#8B1E3F", duration: "3.9s", delay: "2.1s", variant: "four", opacity: 0.8 },
  { id: 109, x: "50%", y: "9%", size: 10, color: "#A43448", duration: "4.7s", delay: "0.9s", variant: "four", opacity: 0.85 },
  { id: 110, x: "32%", y: "19%", size: 6, color: "#8B1E3F", duration: "3.4s", delay: "1.5s", variant: "dot", opacity: 0.72 },
  { id: 111, x: "69%", y: "20%", size: 6, color: "#9E2A3B", duration: "4.0s", delay: "0.4s", variant: "dot", opacity: 0.72 },
  { id: 112, x: "14%", y: "47%", size: 7, color: "#722F37", duration: "4.6s", delay: "2.0s", variant: "dot", opacity: 0.65 },
  { id: 113, x: "86%", y: "44%", size: 8, color: "#A43448", duration: "3.6s", delay: "1.2s", variant: "four", opacity: 0.76 },
  { id: 114, x: "47%", y: "86%", size: 8, color: "#8B1E3F", duration: "4.8s", delay: "0.2s", variant: "dot", opacity: 0.7 },
];

interface WineStarfieldProps {
  density?: "hero" | "cover";
  className?: string;
}

export function WineStarfield({ density = "hero", className = "" }: WineStarfieldProps) {
  const stars = density === "cover" ? COMPACT_STARS : DEFAULT_STARS;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {stars.map((star) => {
        const style: CSSProperties = {
          left: star.x,
          top: star.y,
          width: `${star.size}px`,
          height: `${star.size}px`,
          opacity: star.opacity,
          filter: `drop-shadow(0 0 ${Math.max(4, Math.round(star.size * 0.55))}px rgba(158, 42, 59, 0.75))`,
          ["--twinkle-duration" as string]: star.duration,
          ["--twinkle-delay" as string]: star.delay,
        };

        return (
          <svg
            key={star.id}
            viewBox="0 0 24 24"
            fill="none"
            className="wine-star-twinkle absolute -translate-x-1/2 -translate-y-1/2"
            style={style}
          >
            {star.variant === "four" && (
              <path
                d="M12 1.5L14.2 9.8L22.5 12L14.2 14.2L12 22.5L9.8 14.2L1.5 12L9.8 9.8L12 1.5Z"
                fill={star.color}
              />
            )}
            {star.variant === "five" && (
              <path
                d="M12 2L14.85 8.6L22 9.25L16.55 14L18.18 21L12 17.27L5.82 21L7.45 14L2 9.25L9.15 8.6L12 2Z"
                fill={star.color}
              />
            )}
            {star.variant === "dot" && (
              <circle cx="12" cy="12" r="5.5" fill={star.color} />
            )}
          </svg>
        );
      })}
    </div>
  );
}
