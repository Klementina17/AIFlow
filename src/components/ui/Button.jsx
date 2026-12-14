// A button in the app style.
// variant="primary"   -> glowing purple button (the main action on a page)
// variant="secondary" -> quiet dark gray button (for example "Cancel")
// variant="danger"    -> red button (for example "Delete" in a confirm popup)
// Any other props (type, onClick, disabled, ...) are passed to the <button>.

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50'

const VARIANTS = {
  primary:
    'bg-gradient-to-b from-violet-500 to-violet-600 text-white ring-1 ring-inset ring-white/20 shadow-[0_0_20px_-4px_rgba(139,92,246,0.7)] hover:from-violet-400 hover:to-violet-500 hover:shadow-[0_0_28px_-2px_rgba(139,92,246,0.85)] focus-visible:ring-violet-500/40',
  secondary:
    'border border-white/10 bg-white/5 text-zinc-200 hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:ring-white/10',
  danger:
    'bg-gradient-to-b from-rose-500 to-rose-600 text-white ring-1 ring-inset ring-white/20 shadow-[0_0_20px_-4px_rgba(244,63,94,0.6)] hover:from-rose-400 hover:to-rose-500 hover:shadow-[0_0_28px_-2px_rgba(244,63,94,0.75)] focus-visible:ring-rose-500/40',
}

// The same classes, for links that should look like a button:
// <Link to="/x" className={buttonClass('primary')}>...</Link>
export function buttonClass(variant = 'primary') {
  return `${BASE} ${VARIANTS[variant]}`
}

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  return (
    <button className={`${buttonClass(variant)} ${className}`} {...props}>
      {children}
    </button>
  )
}
