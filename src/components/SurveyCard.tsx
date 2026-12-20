import { ClipboardList, ExternalLink } from 'lucide-react'
import { cx } from '../lib/format'

export const SURVEY_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSfYYs-NZHRWKpZioGDWDEYzxhtAUjbnnb5fSVXwMMA4GeoPdQ/viewform'

/** Convite para a pesquisa de viabilidade (Google Forms) */
export function SurveyCard({ compact, className }: { compact?: boolean; className?: string }) {
  if (compact) {
    return (
      <a
        href={SURVEY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cx('flex items-center gap-2.5 rounded-2xl border border-flare/40 bg-flare/10 p-3 text-[13px] leading-snug hover:bg-flare/15', className)}
      >
        <ClipboardList size={18} className="shrink-0 text-flare" />
        <span>
          <b className="text-chalk">Você usaria este app?</b> <span className="text-mute">Responda em 2 minutos.</span>
        </span>
      </a>
    )
  }
  return (
    <section className={cx('relative overflow-hidden rounded-[24px] border border-flare/40 bg-gradient-to-br from-flare/20 via-panel to-panel p-5', className)}>
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-flare text-ink">
          <ClipboardList size={24} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-[24px] leading-tight font-semibold">Você usaria este app?</h2>
          <p className="mt-1 text-[15px] text-chalk/80">
            Este é um protótipo. Conte o que achou em uma pesquisa rápida: são 8 perguntas, leva uns 2 minutos e ajuda a decidir se o
            app sai do papel. No final, dá para se inscrever como beta tester.
          </p>
          <a
            href={SURVEY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-12 items-center gap-2 rounded-2xl bg-flare px-5 text-[15px] font-semibold text-ink transition-all hover:bg-[#ff8c3a] active:scale-[0.98]"
          >
            Responder pesquisa
            <ExternalLink size={16} />
          </a>
        </div>
      </div>
    </section>
  )
}
