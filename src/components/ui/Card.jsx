// A dark, see-through box with rounded corners, a thin border
// and a faint purple line along the top edge.
export default function Card({ children, className = '' }) {
  return (
    <div
      className={`relative rounded-2xl border border-white/10 bg-zinc-900/70 shadow-2xl shadow-black/40 backdrop-blur-xl ${className}`}
    >
      {/* Purple line on the top edge */}
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />
      {children}
    </div>
  )
}
