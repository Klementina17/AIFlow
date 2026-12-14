import { Sparkles } from 'lucide-react'

// The app logo: a glowing purple square with a sparkle icon, plus the name.
export default function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-700 shadow-[0_0_24px_-2px_rgba(139,92,246,0.7)] ring-1 ring-inset ring-white/20">
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      <span className="text-lg font-bold tracking-tight text-white">AIFlow</span>
    </div>
  )
}
