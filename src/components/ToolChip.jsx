import { Bot } from 'lucide-react'

// A small chip showing the AI tool, each tool with its own icon color.
const COLORS = {
  ChatGPT: 'text-emerald-400',
  Claude: 'text-orange-400',
  Copilot: 'text-sky-400',
  Gemini: 'text-violet-400',
  Other: 'text-zinc-400',
}

export default function ToolChip({ tool }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-xs font-medium text-zinc-300">
      <Bot className={`h-3.5 w-3.5 ${COLORS[tool]}`} />
      {tool}
    </span>
  )
}
