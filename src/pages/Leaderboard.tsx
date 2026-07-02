import { useUI } from '../App'
import useLiveLeaders from '../hooks/useLiveLeaders'

export default function Leaderboard() {
  const { t } = useUI()
  const rankRows = useLiveLeaders()
  const podium = [
    { ...rankRows[1], off: 28 },
    { ...rankRows[0], off: 0 },
    { ...rankRows[2], off: 44 },
  ]
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">🏆 {t.leaderboardTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">{t.leaderboardSub}</p>
      </div>
      <div className="grid grid-cols-3 items-end gap-3.5">
        {podium.map((p) => (
          <div key={p.name} className="card rounded-[18px] border-bd2 px-4 py-5 text-center" style={{ marginTop: p.off }}>
            <div className="mb-2 text-[30px]">{p.badge}</div>
            <div className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-[14px] text-base font-extrabold text-white" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent3))' }}>{p.initials}</div>
            <div className="text-sm font-bold">{p.name}</div>
            <div className="mt-1.5 font-mono text-xl font-extrabold text-up">{p.roi}</div>
          </div>
        ))}
      </div>
      <section className="card overflow-hidden">
        <div className="grid grid-cols-[50px_1fr_1fr_1fr_1fr] gap-3 border-b border-bd px-[22px] py-3.5 text-[11px] uppercase tracking-[.07em] text-faint">
          <span>{t.rank}</span><span>{t.trader}</span>
          <span className="text-right">{t.roi}</span><span className="text-right">{t.winRate}</span><span className="text-right">{t.trades}</span>
        </div>
        {rankRows.map((l) => (
          <div key={l.name} className="grid grid-cols-[50px_1fr_1fr_1fr_1fr] items-center gap-3 border-b border-bd px-[22px] py-[13px]">
            <span className="font-mono font-bold text-dim">{l.badge}</span>
            <span className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-bd bg-surface2 text-xs font-bold">{l.initials}</span>
              <span className="text-sm font-semibold">{l.name}</span>
            </span>
            <span className="text-right font-mono font-bold text-up">{l.roi}</span>
            <span className="text-right font-mono text-dim">{l.win}</span>
            <span className="text-right font-mono text-dim">{l.trades}</span>
          </div>
        ))}
      </section>
    </div>
  )
}
