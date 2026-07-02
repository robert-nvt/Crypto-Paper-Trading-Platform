import type { ReactNode } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { FAQ } from '../constants'
import { fPrice, fUSD } from '../utils'
import FeedRow from '../components/FeedRow'
import Countdown from '../components/Countdown'
import type { FeedItem, Snapshot } from '../types'

export default function Dashboard() {
  const { t, lang, setPage } = useUI()
  const m = useMarket()

  return (
    <div className="flex flex-col gap-[22px]">
      <Hero t={t} setPage={setPage} />
      <div className="grid gap-[18px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
        <Stats lang={lang} m={m} />
        <DominanceCard t={t} m={m} />
        <Heatmap t={t} m={m} />
        <LSRatio t={t} m={m} />
        <Funding t={t} m={m} />
        <Feed title={t.liqFeed} items={m.liq.slice(0, 7)} dot />
        <Feed title={t.whaleAlert} items={m.whales.slice(0, 7)} icon="🐳" />
      </div>
      <section className="card p-[clamp(22px,3vw,34px)]">
        <h2 className="mb-1.5 text-[22px] font-extrabold tracking-[-.02em]">{t.faqTitle}</h2>
        <p className="mb-6 max-w-[60ch] text-sm text-dim">{t.faqSub}</p>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
          {FAQ[lang].map((q) => (
            <div key={q.q} className="rounded-2xl border border-bd bg-surface2 px-5 py-[18px]">
              <div className="mb-2.5 flex items-center gap-2.5">
                <span className="text-lg">{q.icon}</span>
                <h3 className="text-[15px] font-bold">{q.q}</h3>
              </div>
              <p className="text-[13.5px] leading-relaxed text-dim">{q.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function Hero({ t, setPage }: { t: Record<string, string>; setPage: (p: string) => void }) {
  return (
    <section className="card relative flex flex-wrap items-center gap-[30px] overflow-hidden rounded-[26px] p-[clamp(24px,3vw,40px)]">
      <div className="min-w-[280px] flex-1">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-bd bg-surface2 px-[13px] py-1.5 text-xs font-semibold text-accent">⚡ {t.realtime}</div>
        <h1 className="mb-3.5 text-[clamp(28px,4vw,46px)] font-extrabold leading-[1.05] tracking-[-.03em]">{t.heroTitle}</h1>
        <p className="mb-[22px] max-w-[46ch] text-[clamp(14px,1.5vw,17px)] leading-normal text-dim">{t.heroSub}</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => setPage('paper')} className="cursor-pointer rounded-[14px] border-none px-[22px] py-[13px] text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent3))', boxShadow: '0 12px 30px -8px var(--glow)' }}>{t.tryPaper} →</button>
          <button onClick={() => setPage('whales')} className="cursor-pointer rounded-[14px] border border-bd2 bg-surface2 px-[22px] py-[13px] text-sm font-semibold text-tx">🐳 {t.whales}</button>
        </div>
      </div>
      <Radar />
    </section>
  )
}

function Radar() {
  return (
    <div className="relative grid h-[230px] w-[230px] shrink-0 place-items-center">
      <div className="absolute h-[188px] w-[188px] rounded-full border" style={{ borderColor: 'color-mix(in srgb,var(--accent) 50%,transparent)', animation: 'sonarPing 3.2s ease-out infinite' }} />
      <div className="absolute h-[188px] w-[188px] rounded-full border" style={{ borderColor: 'color-mix(in srgb,var(--accent2) 50%,transparent)', animation: 'sonarPing 3.2s ease-out infinite 1.6s' }} />
      <div className="relative grid h-[154px] w-[154px] place-items-center overflow-hidden rounded-full border border-bd2" style={{ background: 'radial-gradient(circle at 38% 32%,color-mix(in srgb,var(--accent) 32%,#06140f),#06140f 72%)', boxShadow: '0 0 54px -8px var(--glow),0 32px 52px -20px rgba(0,0,0,.65),inset 0 2px 16px rgba(255,255,255,.08)' }}>
        <div className="absolute h-[72%] w-[72%] rounded-full border" style={{ borderColor: 'color-mix(in srgb,var(--accent) 28%,transparent)' }} />
        <div className="absolute h-[42%] w-[42%] rounded-full border" style={{ borderColor: 'color-mix(in srgb,var(--accent) 34%,transparent)' }} />
        <div className="absolute h-full w-px" style={{ background: 'color-mix(in srgb,var(--accent) 22%,transparent)' }} />
        <div className="absolute h-px w-full" style={{ background: 'color-mix(in srgb,var(--accent) 22%,transparent)' }} />
        <div className="absolute inset-0" style={{ background: 'conic-gradient(from 0deg,transparent 0deg,color-mix(in srgb,var(--accent) 42%,transparent) 50deg,transparent 80deg)', animation: 'sweep 4s linear infinite' }} />
        <div className="absolute left-[61%] top-[33%] h-2 w-2 rounded-full bg-accent3" style={{ boxShadow: '0 0 9px var(--accent3)', animation: 'pulseDot 2s ease-in-out infinite' }} />
        <div className="absolute left-[37%] top-[63%] h-1.5 w-1.5 rounded-full bg-down" style={{ boxShadow: '0 0 9px var(--down)', animation: 'pulseDot 2.4s ease-in-out infinite' }} />
        <div className="h-[9px] w-[9px] rounded-full bg-accent" style={{ boxShadow: '0 0 15px var(--accent)' }} />
      </div>
    </div>
  )
}

function Stats({ lang, m }: { lang: string; m: Snapshot }) {
  const chg = m.stats.chg
  const stats = [
    { label: 'BTC Price', value: fPrice(m.price), delta: (chg >= 0 ? '▲ +' : '▼ ') + chg.toFixed(2) + '%', col: chg >= 0 ? 'var(--up)' : 'var(--down)' },
    { label: lang === 'vi' ? 'Thanh lý (phiên)' : 'Liquidations', value: fUSD(m.liqBase + m.liqTotal), delta: m.liqLive ? '● live' : '24h', col: m.liqLive ? 'var(--up)' : 'var(--dim)' },
    { label: 'Open Interest', value: fUSD(m.oiBtc * m.price), delta: 'BTC · Binance', col: 'var(--accent2)' },
    { label: 'Fear & Greed', value: String(m.fearGreed.v), delta: lang === 'vi' && m.fearGreed.v >= 55 ? 'Tham lam' : m.fearGreed.label, col: 'var(--accent2)' },
  ]
  return (
    <section className="col-span-full grid gap-3.5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
      {stats.map((s) => (
        <div key={s.label} className="card rounded-[18px] px-[18px] py-4">
          <div className="mb-2 text-xs text-dim">{s.label}</div>
          <div className="font-mono text-[23px] font-bold tracking-[-.01em]">{s.value}</div>
          <div className="mt-1 text-xs font-semibold" style={{ color: s.col }}>{s.delta}</div>
        </div>
      ))}
    </section>
  )
}

function DominanceCard({ t, m }: { t: Record<string, string>; m: Snapshot }) {
  const dom = m.dom
  const grad = `conic-gradient(var(--accent) 0 ${dom.btc}%, var(--accent3) ${dom.btc}% ${dom.btc + dom.eth}%, color-mix(in srgb, var(--dim) 55%, transparent) ${dom.btc + dom.eth}% 100%)`
  const legend = [
    { name: 'BTC', pct: dom.btc.toFixed(1), col: 'var(--accent)' },
    { name: 'ETH', pct: dom.eth.toFixed(1), col: 'var(--accent3)' },
    { name: 'Others', pct: dom.others.toFixed(1), col: 'color-mix(in srgb,var(--dim) 55%,transparent)' },
  ]
  return (
    <section className="card p-[22px]">
      <div className="mb-1 text-[15px] font-bold">{t.dominance}{m.domLive && <span className="ml-2 font-mono text-[10px] text-accent">● live</span>}</div>
      <div className="mb-[18px] text-xs text-dim">{t.mcShare}</div>
      <div className="flex flex-wrap items-center gap-6">
        <div className="grid h-[150px] w-[150px] place-items-center rounded-full transition-all" style={{ background: grad, boxShadow: '0 0 36px -10px var(--glow)' }}>
          <div className="grid h-[104px] w-[104px] place-items-center rounded-full border border-bd bg-bg2 text-center">
            <div>
              <div className="font-mono text-[26px] font-bold text-accent">{dom.btc.toFixed(1)}%</div>
              <div className="text-[11px] text-dim">BTC Dom</div>
            </div>
          </div>
        </div>
        <div className="flex min-w-[130px] flex-1 flex-col gap-3">
          {legend.map((d) => (
            <div key={d.name} className="flex items-center gap-2.5">
              <span className="h-[11px] w-[11px] rounded-[3px]" style={{ background: d.col }} />
              <span className="flex-1 text-[13px] text-dim">{d.name}</span>
              <span className="font-mono text-sm font-semibold">{d.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Heatmap({ t, m }: { t: Record<string, string>; m: Snapshot }) {
  return (
    <section className="card p-[22px]">
      <div className="mb-1 flex items-baseline justify-between">
        <div className="text-[15px] font-bold">{t.heatmap}</div>
        <div className="font-mono text-[13px] text-accent">BTCUSDT {fPrice(m.price)}</div>
      </div>
      <div className="mb-4 flex gap-3.5 text-xs text-dim">
        <span className="text-up">● {t.longLiq}</span>
        <span className="text-down">● {t.shortLiq}</span>
      </div>
      <div className="flex h-32 items-center gap-0.5">
        {m.heatmap.map((h, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-center gap-0.5">
            <div className="flex flex-1 items-end">
              <div className="w-full rounded-t-sm transition-all duration-[900ms]" style={{ height: h.shortH, background: 'linear-gradient(180deg,var(--down),transparent)', opacity: Number(h.shortO) }} />
            </div>
            <div className="flex flex-1 items-start">
              <div className="w-full rounded-b-sm transition-all duration-[900ms]" style={{ height: h.longH, background: 'linear-gradient(0deg,var(--up),transparent)', opacity: Number(h.longO) }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function LSRatio({ t, m }: { t: Record<string, string>; m: Snapshot }) {
  return (
    <section className="card p-[22px]">
      <div className="mb-[18px] flex items-baseline gap-2">
        <div className="text-[15px] font-bold">{t.lsRatio}</div>
        {m.lsLive && <span className="font-mono text-[10px] text-accent">● live</span>}
      </div>
      <div className="flex flex-col gap-[15px]">
        {m.ls.map((r) => (
          <div key={r.sym}>
            <div className="mb-1.5 flex justify-between text-[13px]">
              <span className="font-mono font-semibold">{r.sym}</span>
              <span className="font-mono text-dim">
                <span className="text-up">{r.long}%</span> / <span className="text-down">{r.short}%</span>
              </span>
            </div>
            <div className="flex h-2 overflow-hidden rounded-[5px] bg-down">
              <div style={{ width: r.long + '%', background: 'linear-gradient(90deg,var(--up),#0fb87f)', transition: 'width .45s ease' }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Funding({ t, m }: { t: Record<string, string>; m: Snapshot }) {
  return (
    <section className="card p-[22px]">
      <div className="mb-4 text-[15px] font-bold">{t.fundingT}</div>
      <div className="mb-1.5 grid grid-cols-[1fr_auto_auto] gap-x-3.5 gap-y-2.5 text-[11px] uppercase tracking-[.06em] text-faint">
        <span>{t.symbol}</span><span className="text-right">{t.rate}</span><span className="text-right">{t.next}</span>
      </div>
      <div className="flex flex-col gap-0.5">
        {m.funding.map((f) => (
          <div key={f.sym} className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3.5 gap-y-2.5 border-t border-bd py-[9px] font-mono text-[13px]">
            <span className="font-semibold">{f.sym}</span>
            <span className={'text-right font-semibold ' + (f.rate >= 0 ? 'text-up' : 'text-down')}>{(f.rate >= 0 ? '+' : '') + (f.rate * 100).toFixed(4)}%</span>
            <span className="text-right text-xs text-dim"><Countdown to={f.next} /></span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Feed({ title, items, dot, icon }: { title: string; items: FeedItem[]; dot?: boolean; icon?: ReactNode }) {
  return (
    <section className="card p-[22px]">
      <div className="mb-4 flex items-center gap-2">
        {dot && <span className="h-2 w-2 rounded-full bg-down" style={{ animation: 'pulseDot 1.6s ease-in-out infinite' }} />}
        {icon && <span className="text-[17px]">{icon}</span>}
        <div className="text-[15px] font-bold">{title}</div>
      </div>
      <div className="flex flex-col gap-[7px]">
        {items.map((l) => <FeedRow key={l.id} item={l} />)}
      </div>
    </section>
  )
}
