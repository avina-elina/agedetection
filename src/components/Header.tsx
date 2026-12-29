interface HeaderProps {
  onAnalyzeClick: () => void;
}

export function Header({ onAnalyzeClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#241318] bg-black/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-display whitespace-nowrap shrink-0 text-2xl font-semibold tracking-wide text-[#F6EEEE] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E2A3B]"
        >
          Lily Age
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          <a
            href="#studio"
            className="whitespace-nowrap shrink-0 text-sm text-[#CBBBC0] transition-colors hover:text-[#F6EEEE] hover:underline underline-offset-8 decoration-[#9E2A3B]"
          >
            Studio
          </a>
          <a
            href="#cover"
            className="whitespace-nowrap shrink-0 text-sm text-[#CBBBC0] transition-colors hover:text-[#F6EEEE] hover:underline underline-offset-8 decoration-[#9E2A3B]"
          >
            Back Cover
          </a>
          <a
            href="#model"
            className="whitespace-nowrap shrink-0 text-sm text-[#CBBBC0] transition-colors hover:text-[#F6EEEE] hover:underline underline-offset-8 decoration-[#9E2A3B]"
          >
            Model
          </a>
          <a
            href="#deploy"
            className="whitespace-nowrap shrink-0 text-sm text-[#CBBBC0] transition-colors hover:text-[#F6EEEE] hover:underline underline-offset-8 decoration-[#9E2A3B]"
          >
            Deploy
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onAnalyzeClick}
            className="whitespace-nowrap shrink-0 rounded-md bg-[#8B1E3F] px-4 py-2 text-xs font-medium tracking-wide text-[#FDF7F7] transition-colors hover:bg-[#A6244B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6EEEE]"
          >
            Analyze Photo
          </button>
        </div>
      </div>
    </header>
  );
}
