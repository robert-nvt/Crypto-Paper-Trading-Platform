import { useState, type ChangeEvent } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { fPrice } from '../utils'

interface CalcState { entry: number; target: number; lev: number; margin: number; side: 'long' | 'short' }

const inputCls = 'w-full rounded-xl border border-bd bg-surface2 px-3.5 py-3 font-mono text-[15px] text-tx outline-none'

export default function Calculator() {
  const { t } = useUI()
  const m = useMarket()
  const [c, setC] = useState<CalcState>(() => ({ entry: Math.round(m.price), target: Math.round(m.price * 1.06), lev: 20, margin: 1000, side: 'long' }))
  const set = (k: keyof CalcState) => (e: ChangeEvent<HTMLInputElement>) => setC((s) => ({ ...s, [k]: +e.target.value || 0 }))

  const dir = c.side === 'long' ? 1 : -1
  const liq = c.side === 'long' ? c.entry * (1 - 1 / c.lev) : c.entry * (1 + 1 / c.lev)
  const pnl = c.entry ? c.margin * ((c.target - c.entry) / c.entry * c.lev * dir) : 0
  const roe = c.entry ? (c.target - c.entry) / c.entry * c.lev * dir * 100 : 0

  const sideBtn = (on: boolean, up: boolean) =>
    'flex-1 cursor-pointer rounded-xl border p-3 text-sm font-bold ' +
    (on ? (up ? 'border-up text-up' : 'border-down text-down') : 'border-bd bg-surface2 text-dim')

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">🧮 {t.calcTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">{t.calcSub}</p>
      </div>
      <div className="grid items-start gap-[18px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
        <section className="card flex flex-col gap-4 p-6">
          <div className="flex gap-2">
            <button onClick={() => setC((s) => ({ ...s, side: 'long' }))} className={sideBtn(c.side === 'long', true)} style={c.side === 'long' ? { background: 'color-mix(in srgb,var(--up) 14%,transparent)' } : undefined}>Long</button>
            <button onClick={() => setC((s) => ({ ...s, side: 'short' }))} className={sideBtn(c.side === 'short', false)} style={c.side === 'short' ? { background: 'color-mix(in srgb,var(--down) 14%,transparent)' } : undefined}>Short</button>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs text-dim">{t.entryPrice}</span>
            <input type="number" value={c.entry} onChange={set('entry')} className={inputCls} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs text-dim">{t.targetPrice}</span>
            <input type="number" value={c.target} onChange={set('target')} className={inputCls} />
          </label>
          <div>
            <div className="mb-[7px] flex justify-between text-xs text-dim">
              <span>{t.leverage}</span>
              <span className="font-mono font-bold text-accent">{c.lev}x</span>
            </div>
            <input type="range" min={1} max={125} value={c.lev} onChange={set('lev')} className="h-[5px] w-full cursor-pointer" />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs text-dim">{t.marginUSD}</span>
            <input type="number" value={c.margin} onChange={set('margin')} className={inputCls} />
          </label>
        </section>
        <section className="card flex flex-col gap-3.5 p-6">
          <div className="text-[13px] uppercase tracking-[.08em] text-faint">{t.result}</div>
          <div className="rounded-2xl border border-bd bg-surface2 py-3.5 text-center">
            <div className="text-xs text-dim">{t.estPnl} · {t.roe} {(roe >= 0 ? '+' : '') + roe.toFixed(1)}%</div>
            <div className={'font-mono text-4xl font-extrabold ' + (pnl >= 0 ? 'text-up' : 'text-down')}>{(pnl >= 0 ? '+' : '-') + fPrice(Math.abs(pnl))}</div>
          </div>
          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="rounded-xl border border-bd bg-surface2 px-[15px] py-[13px]">
              <div className="font-sans text-[11px] text-down">{t.liqPrice}</div>
              <div className="text-lg font-bold text-down">{fPrice(liq)}</div>
            </div>
            <div className="rounded-xl border border-bd bg-surface2 px-[15px] py-[13px]">
              <div className="font-sans text-[11px] text-dim">{t.posValue}</div>
              <div className="text-lg font-bold">{fPrice(c.margin * c.lev)}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
