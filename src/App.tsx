import { Compass, Heart, Milestone, Plus, Sparkles, UserRound, type LucideIcon } from 'lucide-react'
import { Tire } from './components/Tire'
import { DemoNote } from './components/ui'
import { SurveyCard } from './components/SurveyCard'
import { cx } from './lib/format'
import { StoreProvider, useStore, type Screen } from './lib/store'
import { AddDestination } from './screens/AddDestination'
import { DestinationDetail } from './screens/DestinationDetail'
import { Discover } from './screens/Discover'
import { Explore } from './screens/Explore'
import { Favorites } from './screens/Favorites'
import { FilterSheet } from './screens/FilterSheet'
import { Profile } from './screens/Profile'
import { ReviewFlow } from './screens/ReviewFlow'
import { SuggestSheet } from './screens/SuggestSheet'
import { Trips } from './screens/Trips'

const NAV: { id: Screen; label: string; icon: LucideIcon }[] = [
  { id: 'explorar', label: 'Explorar', icon: Compass },
  { id: 'descobrir', label: 'Descobrir', icon: Sparkles },
  { id: 'passeios', label: 'Passeios', icon: Milestone },
  { id: 'favoritos', label: 'Favoritos', icon: Heart },
  { id: 'perfil', label: 'Perfil', icon: UserRound },
]

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <Tire size={30} on="var(--color-flare)" />
      <div className="leading-none">
        <div className="font-display text-[22px] font-bold tracking-wide">Mototurismo</div>
        <div className="text-[12px] text-mute">Vale a pilotagem?</div>
      </div>
    </div>
  )
}

function Shell() {
  const { screen, setScreen, trip, setSheet, toasts, openDetail } = useStore()
  const go = (s: Screen) => {
    openDetail(null)
    setScreen(s)
  }
  return (
    <div className="flex h-dvh overflow-hidden">
      {/* sidebar desktop */}
      <nav className="hidden w-[240px] shrink-0 flex-col border-r border-edge bg-panel/60 px-4 py-6 lg:flex" aria-label="Navegação principal">
        <Logo />
        <div className="mt-8 space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              aria-current={screen === n.id ? 'page' : undefined}
              className={cx(
                'flex h-12 w-full items-center gap-3 rounded-2xl px-3.5 text-[15px] font-semibold transition-colors',
                screen === n.id ? 'bg-flare text-ink' : 'text-chalk/80 hover:bg-panel2 hover:text-chalk',
              )}
            >
              <n.icon size={20} />
              {n.label}
              {n.id === 'passeios' && trip.length > 0 && (
                <span className={cx('ml-auto rounded-full px-2 text-[12px]', screen === n.id ? 'bg-ink/20' : 'bg-panel2')}>{trip.length}</span>
              )}
            </button>
          ))}
        </div>
        <button onClick={() => setSheet({ kind: 'add' })} className="mt-6 flex h-12 items-center justify-center gap-2 rounded-2xl border border-edge text-[15px] font-semibold hover:bg-panel2">
          <Plus size={18} /> Cadastrar destino
        </button>
        <SurveyCard compact className="mt-auto" />
        <div className="mt-3 space-y-3 rounded-2xl bg-panel2/60 p-3.5">
          <p className="text-[13px] leading-snug text-chalk/80">
            <b>Pneus</b> medem o lugar. <b>Vale a pilotagem</b> mede quanto rodar até ele.
          </p>
          <DemoNote />
        </div>
      </nav>

      <main className="relative min-w-0 flex-1 pb-[68px] lg:pb-0">
        {screen === 'explorar' && <Explore />}
        {screen === 'descobrir' && <Discover />}
        {screen === 'passeios' && <Trips />}
        {screen === 'favoritos' && <Favorites />}
        {screen === 'perfil' && <Profile />}
      </main>

      {/* barra inferior mobile */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-edge bg-ink/95 backdrop-blur-xl lg:hidden" aria-label="Navegação principal">
        <div className="grid h-[68px] grid-cols-5">
          {NAV.map((n) => {
            const on = screen === n.id
            return (
              <button key={n.id} onClick={() => go(n.id)} aria-current={on ? 'page' : undefined} className={cx('relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold', on ? 'text-flare' : 'text-mute')}>
                {on && <span className="absolute top-0 h-[3px] w-8 rounded-b-full bg-flare" />}
                <span className="relative">
                  <n.icon size={22} strokeWidth={on ? 2.4 : 2} />
                  {n.id === 'passeios' && trip.length > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-flare px-1 text-[10px] font-bold text-ink">{trip.length}</span>
                  )}
                </span>
                {n.label}
              </button>
            )
          })}
        </div>
      </nav>

      <DestinationDetail />
      <FilterSheet />
      <ReviewFlow />
      <AddDestination />
      <SuggestSheet />

      {/* toasts */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('animate-rise rounded-2xl px-4 py-3 text-[14px] font-semibold shadow-2xl', t.tone === 'info' ? 'bg-chalk text-ink' : 'bg-go text-ink')}>
            {t.text}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
