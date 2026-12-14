// A white box with rounded corners, a thin border and a soft shadow.
export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/70 bg-white shadow-sm shadow-slate-200/50 ${className}`}
    >
      {children}
    </div>
  )
}
