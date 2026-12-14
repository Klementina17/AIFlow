// A circle with a person's initials, e.g. "Ana Petrova" -> "AP".
export default function Avatar({ name, size = 'md' }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const sizeClass = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-purple-700/30 font-semibold text-violet-100 ring-1 ring-inset ring-violet-400/30 ${sizeClass}`}
    >
      {initials}
    </div>
  )
}
