// The dark "techy" background: a faint grid that fades out,
// and a purple glow at the top. It stays still while the page scrolls.
const gridStyle = {
  backgroundImage:
    'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
  backgroundSize: '44px 44px',
  maskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, black 40%, transparent 100%)',
  WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, black 40%, transparent 100%)',
}

export default function DarkBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={gridStyle} />
      <div className="absolute -top-48 left-1/2 h-[28rem] w-[44rem] max-w-[150vw] -translate-x-1/2 rounded-full bg-violet-600/20 blur-3xl" />
    </div>
  )
}
