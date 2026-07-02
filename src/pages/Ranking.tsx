import { useUI } from '../App'
import useLiveLeaders from '../hooks/useLiveLeaders'

export default function Ranking() {
  const { t } = useUI()
  const rankRows = useLiveLeaders()
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">⚡ {t.rankingTitle}</h1>
        <span className="rounded-[7px] bg-accent2 px-[9px] py-1 text-[11px] font-extrabold tracking-[.06em] text-[#04130d]">NEW</span>
      </div>
      <p className="-mt-3 text-[15px] text-dim">{t.rankingSub}</p>
      <section className="card flex flex-col gap-4 p-6">
        {rankRows.map((l) => (
          <div key={l.name} className="flex items-center gap-3.5">
            <span className="w-[34px] font-mono font-bold" style={{ color: l.rankCol }}>{l.badge}</span>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent3))' }}>{l.initials}</span>
            <div className="min-w-0 flex-1">
              <div className="mb-[5px] flex justify-between text-[13px]">
                <span className="font-semibold">{l.name}</span>
                <span className="font-mono text-dim">{t.winRate} {l.win}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-[5px] bg-surface2">
                <div className="h-full rounded-[5px]" style={{ width: l.win, background: 'linear-gradient(90deg,var(--accent2),var(--accent))' }} />
              </div>
            </div>
            <span className="min-w-[78px] text-right font-mono font-bold text-up">{l.roi}</span>
          </div>
        ))}
      </section>
    </div>
  )
}
