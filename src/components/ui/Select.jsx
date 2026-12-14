import { ChevronDown } from 'lucide-react'
import { fieldClass, labelClass } from './Input.jsx'

// A dropdown with its label, in the app style.
// Put the <option> elements inside, like a normal <select>.
// Any other props (value, defaultValue, onChange, aria-label, ...) go to the <select>.
export default function Select({ id, label, small = false, className = '', children, ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={`${fieldClass} cursor-pointer appearance-none pl-3.5 pr-9 ${small ? 'py-2' : 'py-2.5'}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
      </div>
    </div>
  )
}
