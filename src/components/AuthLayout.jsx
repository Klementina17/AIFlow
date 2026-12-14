import { Outlet, useLocation } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import DarkBackground from './DarkBackground.jsx'
import Footer from './Footer.jsx'
import Logo from './Logo.jsx'
import { useCases } from '../data/fakeData.js'
import { formatHours, totalHoursInUse } from '../lib/stats.js'

const hoursSaved = formatHours(totalHoursInUse(useCases))

// One quote per page, shown big in the left panel.
// `name` is optional: Login has a slogan with no name, Sign up has a person
// from the fake data (not a real person).
const quotes = {
  login: { text: 'Know exactly what AI does for your company.' },
  signup: {
    text: 'Every idea starts small. Log it, test it, and let the numbers show what really works.',
    name: 'Boris Nikolov',
    role: 'IT manager',
  },
}

// Two panels side by side for Login and Sign up:
// a quote on the left (laptop only), the form on the right.
export default function AuthLayout() {
  const { pathname } = useLocation()
  const quote = pathname === '/signup' ? quotes.signup : quotes.login

  return (
    <div className="relative flex min-h-screen text-zinc-100">
      <DarkBackground />

      {/* Left panel: logo, quote, numbers */}
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-white/10 bg-zinc-900/40 p-12 backdrop-blur-sm lg:flex xl:p-16">
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-purple-700/25 blur-3xl" />

        <div className="relative">
          <Logo />
        </div>

        <figure className="relative max-w-lg">
          <blockquote className="text-3xl font-semibold leading-snug tracking-tight text-white xl:text-4xl">
            {quote.text}
          </blockquote>
          {quote.name && (
            <figcaption className="mt-8 flex items-center gap-3">
              <Avatar name={quote.name} />
              <div>
                <p className="font-semibold text-white">{quote.name}</p>
                <p className="text-sm text-zinc-400">{quote.role}</p>
              </div>
            </figcaption>
          )}
        </figure>

        <div className="relative grid max-w-lg grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-3xl font-bold text-white">{hoursSaved}h</p>
            <p className="mt-1 text-sm text-zinc-400">saved every week</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-3xl font-bold text-white">{useCases.length}</p>
            <p className="mt-1 text-sm text-zinc-400">use cases tracked</p>
          </div>
        </div>
      </aside>

      {/* Right panel: the form */}
      <div className="relative flex flex-1 flex-col">
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8 flex justify-center lg:hidden">
              <Logo />
            </div>
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
