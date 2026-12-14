import Card from './Card.jsx'

const COLORS = {
  violet: 'bg-violet-500/10 text-violet-300 ring-violet-500/25',
  emerald: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25',
  amber: 'bg-amber-500/10 text-amber-300 ring-amber-500/25',
  zinc: 'bg-white/5 text-zinc-300 ring-white/10',
}

// A small card with an icon, a label and a big number.
export default function StatCard({ icon: Icon, label, value, hint, color = 'violet' }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset ${COLORS[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-sm font-medium text-zinc-400">{label}</p>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </Card>
  )
}
