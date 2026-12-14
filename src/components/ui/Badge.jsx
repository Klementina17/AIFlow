// The status badge: a rounded label with a glowing dot,
// a different color for each status.
const STYLES = {
  Idea: { badge: 'bg-zinc-500/10 text-zinc-300 ring-zinc-500/25', dot: 'bg-zinc-400' },
  Testing: {
    badge: 'bg-amber-500/10 text-amber-300 ring-amber-500/25',
    dot: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]',
  },
  'In use': {
    badge: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25',
    dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]',
  },
  Rejected: {
    badge: 'bg-rose-500/10 text-rose-300 ring-rose-500/25',
    dot: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]',
  },
}

export default function Badge({ status }) {
  const style = STYLES[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  )
}
