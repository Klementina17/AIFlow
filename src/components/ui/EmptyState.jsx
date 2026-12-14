import Card from './Card.jsx'

// Shown when a list has nothing in it yet.
export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <Card className="px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 ring-1 ring-inset ring-violet-500/25">
        <Icon className="h-7 w-7 text-violet-300" />
      </div>
      <p className="mt-4 text-lg font-semibold text-white">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-400">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </Card>
  )
}
