import { useId } from 'react'
import { cx, fmt1, fmtInt } from '../lib/format'

const NOTCHES = 18

/** Pneu de moto estilizado: banda de rodagem com sulcos, aro e raios. `fill` de 0 a 1. */
export function Tire({ fill = 1, size = 16, on = 'var(--color-sun)', off = 'var(--color-edge)' }: { fill?: number; size?: number; on?: string; off?: string }) {
  const id = useId().replace(/:/g, '')
  const f = Math.max(0, Math.min(1, fill))
  const shape = (color: string) => (
    <g>
      <circle cx="12" cy="12" r="10.6" fill="none" stroke={color} strokeWidth="3.6" mask={`url(#m${id})`} />
      <circle cx="12" cy="12" r="5.6" fill="none" stroke={color} strokeWidth="1.3" />
      {[0, 72, 144, 216, 288].map((a) => (
        <line key={a} x1="12" y1="12" x2="12" y2="6.6" stroke={color} strokeWidth="1.25" strokeLinecap="round" transform={`rotate(${a} 12 12)`} />
      ))}
      <circle cx="12" cy="12" r="1.9" fill={color} />
    </g>
  )
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <defs>
        <mask id={`m${id}`}>
          <rect width="24" height="24" fill="#fff" />
          {Array.from({ length: NOTCHES }, (_, i) => (
            <rect key={i} x="11.35" y="0" width="1.3" height="3.2" fill="#000" transform={`rotate(${(360 / NOTCHES) * i} 12 12)`} />
          ))}
        </mask>
        <clipPath id={`c${id}`}>
          <rect x="0" y="0" width={24 * f} height="24" />
        </clipPath>
      </defs>
      {f < 1 && shape(off)}
      {f > 0 && <g clipPath={`url(#c${id})`}>{shape(on)}</g>}
    </svg>
  )
}

export function TireRow({ value, size = 16, gap = 2 }: { value: number; size?: number; gap?: number }) {
  return (
    <span className="inline-flex items-center" style={{ gap }} role="img" aria-label={`${fmt1(value)} de 5 pneus`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Tire key={i} size={size} fill={value - i} />
      ))}
    </span>
  )
}

/** "4,7 pneus · 128 avaliações" */
export function TireRating({
  value,
  count,
  size = 14,
  compact,
  className,
}: {
  value: number
  count?: number
  size?: number
  compact?: boolean
  className?: string
}) {
  if (!count) {
    return <span className={cx('text-sm text-mute', className)}>Sem avaliações ainda</span>
  }
  return (
    <span className={cx('inline-flex items-center gap-2 whitespace-nowrap', className)}>
      {compact ? <Tire size={size + 2} /> : <TireRow value={value} size={size} />}
      <span className="text-sm">
        <b className="font-semibold text-chalk">{fmt1(value)}</b>
        <span className="text-mute"> pneus</span>
        {count !== undefined && <span className="text-mute"> · {fmtInt(count)} {count === 1 ? 'avaliação' : 'avaliações'}</span>}
      </span>
    </span>
  )
}
