import { cx, fmtInt, WORTH_LABELS, WORTH_SHORT, worthLevel } from '../lib/format'

export const WORTH_COLORS = ['#5b6168', '#ff5a4f', '#9aa1a9', '#ffb21f', '#a3e05a', '#3ddc84']
export const worthColor = (w: number) => WORTH_COLORS[worthLevel(w)]

/** barras crescentes, como um acelerador */
export function WorthBars({ value, size = 14 }: { value: number; size?: number }) {
  const lvl = worthLevel(value)
  const c = WORTH_COLORS[lvl]
  return (
    <span className="inline-flex items-end gap-[2px]" style={{ height: size }} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className="w-[3px] rounded-[1px]"
          style={{ height: `${30 + i * 14}%`, background: i <= lvl ? c : 'var(--color-edge)' }}
        />
      ))}
    </span>
  )
}

/** indicador compacto para cards */
export function WorthPill({ value, short, className }: { value: number; short?: boolean; className?: string }) {
  const lvl = worthLevel(value)
  return (
    <span
      className={cx('inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-2.5 text-[13px] font-semibold whitespace-nowrap', className)}
      style={{ background: `${WORTH_COLORS[lvl]}1f`, color: WORTH_COLORS[lvl] }}
      title={`Vale a pilotagem? ${WORTH_LABELS[lvl]}`}
    >
      <WorthBars value={value} size={12} />
      {short ? WORTH_SHORT[lvl] : WORTH_LABELS[lvl]}
    </span>
  )
}

/** conta-giros: destaque na página de detalhes */
export function WorthGauge({ value, votes }: { value: number; votes: number }) {
  const lvl = worthLevel(value)
  const R = 78
  const cxp = 100
  const cyp = 96
  const seg = (i: number) => {
    const gap = 3.2
    const a0 = 180 + i * 36 + gap / 2
    const a1 = 180 + (i + 1) * 36 - gap / 2
    const p = (a: number, r: number) => [cxp + r * Math.cos((a * Math.PI) / 180), cyp + r * Math.sin((a * Math.PI) / 180)]
    const [x0, y0] = p(a0, R)
    const [x1, y1] = p(a1, R)
    return `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}`
  }
  const t = value ? (Math.min(5, Math.max(1, value)) - 0.5) / 5 : 0
  const ang = 180 + t * 180
  const nx = cxp + 62 * Math.cos((ang * Math.PI) / 180)
  const ny = cyp + 62 * Math.sin((ang * Math.PI) / 180)
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 200 108" className="w-[150px] shrink-0 sm:w-[176px]" role="img" aria-label={`Vale a pilotagem: ${WORTH_LABELS[lvl]}`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={seg(i)} fill="none" strokeWidth="13" stroke={i < lvl ? WORTH_COLORS[i + 1] : '#24282d'} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const a = ((180 + i * 36 + 18) * Math.PI) / 180
          return (
            <text key={i} x={cxp + 56 * Math.cos(a)} y={cyp + 56 * Math.sin(a) + 4} textAnchor="middle" fontSize="11" fontWeight="600" fill={i < lvl ? '#f4f1ea' : '#5b6168'}>
              {i + 1}
            </text>
          )
        })}
        {value > 0 && (
          <>
            <line x1={cxp} y1={cyp} x2={nx} y2={ny} stroke="#f4f1ea" strokeWidth="3" strokeLinecap="round" />
            <circle cx={cxp} cy={cyp} r="7" fill="#f4f1ea" />
            <circle cx={cxp} cy={cyp} r="3" fill="#0c0d0f" />
          </>
        )}
      </svg>
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-mute">Vale a pilotagem?</div>
        <div className="font-display text-[26px] leading-[1.05] font-semibold text-balance" style={{ color: WORTH_COLORS[lvl] }}>
          {WORTH_LABELS[lvl]}
        </div>
        <div className="mt-1 text-[13px] text-mute">{votes ? `${fmtInt(votes)} motociclistas opinaram` : 'Seja o primeiro a opinar'}</div>
      </div>
    </div>
  )
}
