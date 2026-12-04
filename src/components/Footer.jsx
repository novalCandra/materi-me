import { getIcon } from '../lib/icons.js'

export default function Footer({ onCelebrate }) {
  const Sparkles = getIcon('sparkles')

  return (
    <footer className="mt-auto border-t-2 border-duoBorder bg-white px-4 py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-xs font-bold text-duoGraySub sm:flex-row">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <span className="font-black text-[#1E293B]">Role Spinner</span>
          <span className="hidden sm:inline">—</span>
          <span>AI-powered gamified practice engine.</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <span>React • Tailwind • Lucide • OpenRouter</span>
          <span className="hidden sm:inline">•</span>
          <button
            type="button"
            onClick={onCelebrate}
            className="flex items-center gap-1 font-black text-brandRed hover:underline"
          >
            Celebrate <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
