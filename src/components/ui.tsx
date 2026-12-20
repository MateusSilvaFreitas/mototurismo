import { useEffect, type ReactNode } from 'react'
import {
  Binoculars,
  Coffee,
  Croissant,
  Droplets,
  Landmark,
  MapPin,
  Route,
  UtensilsCrossed,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { Category, Place } from '../data/types'
import { cx } from '../lib/format'
import { Scene } from './Scene'

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  cafe: Coffee,
  padaria: Croissant,
  restaurante: UtensilsCrossed,
  mirante: Binoculars,
  turistico: Landmark,
  cachoeira: Droplets,
  estrada: Route,
  outros: MapPin,
}

export function CategoryIcon({ category, size = 16, className }: { category: Category; size?: number; className?: string }) {
  const I = CATEGORY_ICON[category]
  return <I size={size} className={className} strokeWidth={2} />
}

export function Cover({ place, variantSeed = 0, className }: { place: Place; variantSeed?: number; className?: string }) {
  const photo = place.photos?.[variantSeed]
  if (photo) return <img src={photo} alt="" className={cx('h-full w-full object-cover', className)} />
  return (
    <Scene
      variant={place.scene.variant}
      palette={(place.scene.palette + variantSeed) % 5}
      seed={place.scene.seed + variantSeed * 71}
      className={cx('h-full w-full', className)}
    />
  )
}

export function Chip({
  active,
  onClick,
  children,
  icon,
  className,
  size = 'md',
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  icon?: ReactNode
  className?: string
  size?: 'sm' | 'md'
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full border font-medium whitespace-nowrap transition-colors',
        size === 'sm' ? 'h-9 px-3 text-[13px]' : 'h-10 px-4 text-sm',
        active ? 'border-flare bg-flare text-ink' : 'border-edge bg-panel text-chalk hover:border-mute/60',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  )
}

export function IconButton({
  label,
  onClick,
  children,
  className,
  active,
}: {
  label: string
  onClick?: () => void
  children: ReactNode
  className?: string
  active?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cx(
        'grid h-11 w-11 shrink-0 place-items-center rounded-full border backdrop-blur-md transition-colors',
        active ? 'border-flare bg-flare text-ink' : 'border-white/10 bg-ink/75 text-chalk hover:bg-panel2',
        className,
      )}
    >
      {children}
    </button>
  )
}

/** Bottom sheet no mobile, modal centralizado no desktop */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  tall,
}: {
  open: boolean
  onClose: () => void
  title?: ReactNode
  children: ReactNode
  footer?: ReactNode
  tall?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 animate-fade bg-black/60 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={cx(
          'relative flex w-full animate-rise flex-col rounded-t-[28px] border-t border-edge bg-panel shadow-2xl lg:max-w-[560px] lg:rounded-[28px] lg:border',
          tall ? 'h-[92dvh] lg:h-[86vh]' : 'max-h-[92dvh] lg:max-h-[86vh]',
        )}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-edge lg:hidden" />
        {title && (
          <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-2">
            <div className="font-display text-[24px] font-semibold">{title}</div>
            <button onClick={onClose} aria-label="Fechar" className="grid h-10 w-10 place-items-center rounded-full bg-panel2 text-mute hover:text-chalk">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>
        {footer && <div className="pb-safe border-t border-edge px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 className="font-display text-[22px] leading-tight font-semibold text-balance">{children}</h2>
      {action}
    </div>
  )
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  className,
  disabled,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'soft'
  className?: string
  disabled?: boolean
  type?: 'button' | 'submit'
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-[15px] font-semibold transition-all active:scale-[0.98] disabled:opacity-40',
        variant === 'primary' && 'bg-flare text-ink hover:bg-[#ff8c3a]',
        variant === 'soft' && 'bg-panel2 text-chalk hover:bg-edge',
        variant === 'ghost' && 'border border-edge text-chalk hover:bg-panel2',
        className,
      )}
    >
      {children}
    </button>
  )
}

export function DemoNote({ className }: { className?: string }) {
  return <p className={cx('text-[12px] text-mute/80', className)}>Protótipo · destinos, avaliações e pessoas são fictícios.</p>
}
