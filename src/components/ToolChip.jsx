import { Bot } from 'lucide-react'

// A small chip showing the AI tool, each tool with its own color.
const COLORS = {
  ChatGPT: 'text-emerald-600',
  Claude: 'text-orange-600',
  Copilot: 'text-sky-600',
  Gemini: 'text-violet-600',
  Other: 'text-slate-500',
}

export default function ToolChip({ tool }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700">
      <Bot className={`h-3.5 w-3.5 ${COLORS[tool]}`} />
      {tool}
    </span>
  )
}
