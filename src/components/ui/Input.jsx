// The look shared by all form fields (Input, Select, Textarea).
export const fieldClass =
  'block w-full rounded-xl border border-white/10 bg-zinc-950/60 text-sm text-zinc-100 placeholder:text-zinc-600 transition focus:border-violet-500/70 focus:outline-none focus:ring-4 focus:ring-violet-500/15'

export const labelClass = 'mb-1.5 block text-sm font-medium text-zinc-300'

// A text field with its label, in the app style.
// - label: the text above the field
// - hint:  optional small grey text under the field
// - icon:  optional lucide icon shown inside the field on the left (e.g. icon={Mail})
// - right: optional thing shown inside the field on the right (e.g. a show-password button)
// - small: a slightly smaller field (used in tables)
// Any other props (type, placeholder, value, onChange, ...) are passed to the <input>.
export default function Input({ id, label, hint, icon: Icon, right, small = false, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        )}
        <input
          id={id}
          className={`${fieldClass} ${small ? 'py-2' : 'py-2.5'} ${Icon ? 'pl-10' : 'pl-3.5'} ${
            right ? 'pr-11' : 'pr-3.5'
          }`}
          {...props}
        />
        {right && <div className="absolute right-2 top-1/2 -translate-y-1/2">{right}</div>}
      </div>
      {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  )
}
