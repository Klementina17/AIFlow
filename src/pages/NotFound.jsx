import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { primaryButton } from '../components/ui.js'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
        <Compass className="h-8 w-8 text-blue-600" />
      </div>
      <p className="mt-6 bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-7xl font-extrabold tracking-tight text-transparent">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-sm text-slate-500">
        The page you are looking for does not exist or was moved.
      </p>
      <Link to="/" className={`${primaryButton} mt-8`}>
        Go home
      </Link>
    </div>
  )
}
