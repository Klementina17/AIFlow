import { fieldClass, labelClass } from './Input.jsx'

// A multi-line text field with its label, in the app style.
export default function Textarea({ id, label, hint, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      )}
      <textarea id={id} className={`${fieldClass} resize-y px-3.5 py-2.5`} {...props} />
      {hint && <p className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  )
}
