import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { buttonClass } from '../components/ui/Button.jsx'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 ring-1 ring-inset ring-violet-500/25">
        <Compass className="h-8 w-8 text-violet-300" />
      </div>
      <p className="mt-6 bg-gradient-to-b from-violet-200 to-violet-600 bg-clip-text text-8xl font-extrabold tracking-tight text-transparent drop-shadow-[0_0_30px_rgba(139,92,246,0.5)]">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-white">Page not found</h1>
      <p className="mt-2 max-w-sm text-zinc-400">The page you are looking for does not exist or was moved.</p>
      <Link to="/" className={`${buttonClass('primary')} mt-8`}>
        Go home
      </Link>
    </div>
  )
}
