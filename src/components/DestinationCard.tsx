import type { ReactNode } from 'react'
import { Heart, Navigation, Sparkles, Plus } from 'lucide-react'
import { CATEGORY_LABEL } from '../data/destinations'
import type { Place } from '../data/types'
import { cx, duration, PRICE_LABEL, priceSigns } from '../lib/format'
import { useStore } from '../lib/store'
import { WorthPill } from './RideWorth'
import { TireRating } from './Tire'
import { CategoryIcon, Cover } from './ui'

function FavButton({ id, className }: { id: string; className?: string }) {
  const { favorites, toggleFavorite } = useStore()
  const on = favorites.includes(id)
  return (
    <button
      type="button"
      aria-label={on ? 'Remover dos favoritos' : 'Favoritar'}
      aria-pressed={on}
      onClick={(e) => {
        e.stopPropagation()
        toggleFavorite(id)
      }}
      className={cx('grid h-10 w-10 place-items-center rounded-full bg-ink/60 backdrop-blur-md transition-transform active:scale-90', className)}
    >
      <Heart size={18} className={on ? 'fill-flare text-flare' : 'text-chalk'} />
    </button>
  )
}

export function Meta({ place }: { place: Place }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-[13px] text-mute">
      <CategoryIcon category={place.category} size={14} className="shrink-0 text-flare" />
      <span className="truncate">
        {CATEGORY_LABEL[place.category]} · {place.city}
      </span>
    </div>
  )
}

export function DistanceBadge({ place, className }: { place: Place; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full bg-ink/70 px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap backdrop-blur-md', className)}>
      <Navigation size={12} className="rotate-45 text-flare" />
      {place.distanceKm} km
      <span className="font-normal text-mute">· {duration(place.driveMin)}</span>
    </span>
  )
}

export function FeatureCard({ place, reason, fit, className }: { place: Place; reason?: string; fit?: string; className?: string }) {
  const { openDetail } = useStore()
  return (
    <article
      onClick={() => openDetail(place.id)}
      className={cx('group cursor-pointer overflow-hidden rounded-[22px] bg-panel ring-1 ring-white/5 transition hover:ring-white/15', className)}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Cover place={place} className="transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            {place.isNew && <span className="rounded-full bg-go px-2.5 py-1 text-[12px] font-bold text-ink">Novo</span>}
            {place.hidden && <span className="rounded-full bg-ink/70 px-2.5 py-1 text-[12px] font-semibold backdrop-blur-md">Escondido</span>}
          </div>
          <FavButton id={place.id} />
        </div>
        <DistanceBadge place={place} className="absolute bottom-3 left-3" />
      </div>
      <div className="space-y-2.5 p-4">
        <div>
          <h3 className="font-display text-[22px] leading-tight font-semibold">{place.name}</h3>
          <Meta place={place} />
        </div>
        <TireRating value={place.rating} count={place.reviewCount} />
        <div className="flex flex-wrap items-center gap-2">
          <WorthPill value={place.rideWorth} />
          <span className="text-[13px] text-mute" title={place.priceNote}>
            <b className="font-semibold text-chalk">{priceSigns(place.price)}</b> {PRICE_LABEL[place.price]}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {place.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-md bg-panel2 px-2 py-1 text-[12px] text-chalk/85">
              {t}
            </span>
          ))}
        </div>
        {reason && (
          <div className={cx('flex items-center gap-1.5 border-t border-edge pt-2.5 text-[13px]', fit === 'fraco' ? 'text-mute' : 'text-go')}>
            <Sparkles size={14} />
            {reason}
          </div>
        )}
      </div>
    </article>
  )
}

export function CompactCard({ place, reason, active, onClick }: { place: Place; reason?: string; active?: boolean; onClick?: () => void }) {
  const { openDetail, addToTrip } = useStore()
  return (
    <article
      onClick={onClick ?? (() => openDetail(place.id))}
      className={cx(
        'flex w-[86vw] max-w-[380px] shrink-0 cursor-pointer gap-3 rounded-[22px] bg-panel/95 p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] ring-1 backdrop-blur-xl transition',
        active ? 'ring-flare' : 'ring-white/10',
      )}
    >
      <div className="relative h-[116px] w-[104px] shrink-0 overflow-hidden rounded-2xl">
        <Cover place={place} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-[19px] leading-tight font-semibold">{place.name}</h3>
            <Meta place={place} />
          </div>
          <FavButton id={place.id} className="-mt-1 -mr-1 h-9 w-9 bg-panel2" />
        </div>
        <TireRating value={place.rating} count={place.reviewCount} size={13} compact className="mt-1.5" />
        <div className="mt-auto flex items-center gap-2 pt-2">
          <WorthPill value={place.rideWorth} short className="py-0.5 text-[12px]" />
          <span className="text-[13px] font-semibold whitespace-nowrap">{place.distanceKm} km</span>
          <button
            type="button"
            aria-label="Adicionar ao passeio"
            onClick={(e) => {
              e.stopPropagation()
              addToTrip(place.id)
            }}
            className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-full bg-panel2 text-chalk hover:bg-flare hover:text-ink"
          >
            <Plus size={16} />
          </button>
        </div>
        {reason && <div className="sr-only">{reason}</div>}
      </div>
    </article>
  )
}

export function PosterCard({ place, className, wide }: { place: Place; className?: string; wide?: boolean }) {
  const { openDetail } = useStore()
  return (
    <article
      onClick={() => openDetail(place.id)}
      className={cx('group relative shrink-0 cursor-pointer overflow-hidden rounded-[22px] ring-1 ring-white/5', wide ? 'aspect-[4/3] w-[82vw] max-w-[420px]' : 'aspect-[3/4] w-[58vw] max-w-[260px]', className)}
    >
      <Cover place={place} className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]" />
      <div className="fade-b absolute inset-0" />
      <div className="absolute top-3 right-3">
        <FavButton id={place.id} />
      </div>
      <div className="absolute top-3 left-3">
        <DistanceBadge place={place} />
      </div>
      <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-4">
        <h3 className="font-display text-[22px] leading-[1.05] font-semibold text-balance">{place.name}</h3>
        <Meta place={place} />
        <TireRating value={place.rating} count={place.reviewCount} size={12} />
        <WorthPill value={place.rideWorth} short className="bg-ink/60 backdrop-blur-md" />
      </div>
    </article>
  )
}

export function RowCard({ place, right }: { place: Place; right?: ReactNode }) {
  const { openDetail } = useStore()
  return (
    <article onClick={() => openDetail(place.id)} className="flex cursor-pointer items-center gap-3 rounded-2xl p-2 transition hover:bg-panel">
      <div className="h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl">
        <Cover place={place} />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[16px] font-semibold">{place.name}</h3>
        <Meta place={place} />
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <TireRating value={place.rating} count={place.reviewCount} size={11} compact />
          <span className="text-[13px] text-mute">{place.distanceKm} km</span>
        </div>
      </div>
      {right ?? <FavButton id={place.id} className="bg-panel2" />}
    </article>
  )
}
