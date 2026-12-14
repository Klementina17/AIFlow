import { Sparkles } from 'lucide-react'

// The app logo: a blue square with a sparkle icon, plus the name.
export default function Logo({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
          light ? 'bg-white/15 ring-1 ring-white/25' : 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-blue-600/30'
        }`}
      >
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      <span className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
        AIFlow
      </span>
    </div>
  )
}
