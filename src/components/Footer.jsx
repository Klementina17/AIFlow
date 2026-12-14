import { ExternalLink } from 'lucide-react'

export const GITHUB_URL = 'https://github.com/Klementina17/AIFlow'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 px-6 py-5">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
        <p>AIFlow · AI Use-Case Tracker</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-blue-600"
        >
          View on GitHub
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  )
}
