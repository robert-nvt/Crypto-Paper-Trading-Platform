import { memo, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { fNum, fPrice } from '../utils'
import TradingViewChart from '../components/TradingViewChart'
import Countdown from '../components/Countdown'
import type { BookRaw, PaperPos, PaperState, Snapshot, Ticker } from '../types'

export default function Paper() {
  const { t, theme, paper, setPaper } = useUI()
  const m = useMarket()
  const price = m.price

  const [lev, setLev] = useState(20)
  const [qty, setQty] = useState(0.2)
  const [pct, setPct] = useState(0)
  const [limitPrice, setLimitPrice] = useState(() => Math.round(m.price))
  const [orderTab, setOrderTab] = useState<'Open' | 'Close'>('Open')
  const [orderType, setOrderType] = useState<'Limit' | 'Market'>('Limit')
  const [bookGroup, setBookGroup] = useState(0.1)

  const maxQty = price ? paper.bal * lev / price : 0
  const openSide = (side: 'long' | 'short') => setPaper((p) => ({ ...p, pos: { side, entry: price, lev, size: qty > 0 ? qty : 0.1 } }))
  const closePos = () => setPaper((p) => {
    if (!p.pos) return p
    const dir = p.pos.side === 'long' ? 1 : -1
    return { bal: Math.round(p.bal + p.pos.size * (price - p.pos.entry) * dir), pos: null }
  })
  const reset = () => { setPaper({ bal: 100000, pos: null }); setPct(0); setQty(0.2) }

  const chg = m.stats.chg
  const chgCol = chg >= 0 ? 'var(--up)' : 'var(--down)'

  return (
    <div className="flex flex-col gap-3">
      <TickerStrip tickers={m.tickers} />

      {/* Symbol stats bar */}
      <div className="panel flex flex-wrap items-center gap-[26px] rounded-[14px] px-[18px] py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-[26px] w-[26px] place-items-center rounded-full text-sm" style={{ background: 'linear-gradient(135deg,var(--accent3),#f7931a)' }}>₿</span>
          <span className="text-base font-extrabold">BTCUSDT</span>
          <span className="rounded-md bg-surface2 px-[7px] py-[3px] text-[9px] font-extrabold uppercase tracking-[.08em] text-accent">{t.perp}</span>
        </div>
        <Stat label={t.markPrice}><span className="font-mono text-[22px] font-extrabold" style={{ color: chgCol }}>{fNum(price)}</span></Stat>
        <Stat label={t.h24change}><span className="font-mono text-[13px] font-bold" style={{ color: chgCol }}>{(chg >= 0 ? '+' : '') + chg.toFixed(2)}%</span></Stat>
        <Stat label={t.h24high}><span className="font-mono text-[13px] font-semibold">{Math.round(m.stats.high).toLocaleString()}</span></Stat>
        <Stat label={t.h24low}><span className="font-mono text-[13px] font-semibold">{Math.round(m.stats.low).toLocaleString()}</span></Stat>
        <Stat label={t.h24vol}><span className="font-mono text-[13px] font-semibold">{(m.stats.vol / 1000).toFixed(1)}K</span></Stat>
        <div className="ml-auto text-right">
          <div className="text-[10px] uppercase tracking-[.06em] text-faint">{t.fundingCd}</div>
          <div className="font-mono text-[13px] font-semibold text-accent3">
            {(m.funding[0] ? (m.funding[0].rate * 100).toFixed(4) : '0.0100')}% · <Countdown to={m.funding[0] ? m.funding[0].next : Date.now() + 8 * 3600e3} />
          </div>
        </div>
      </div>

      {/* Chart / order book / order form */}
      <div data-role="terminal" className="grid items-stretch gap-3" style={{ gridTemplateColumns: 'minmax(0,1fr) 272px 300px' }}>
        <section className="panel flex min-w-0 flex-col overflow-hidden">
          <TradingViewChart theme={theme} />
        </section>

        <OrderBook t={t} m={m} price={price} chgCol={chgCol} group={bookGroup} setGroup={setBookGroup} />

        <OrderForm
          t={t} price={price} bal={paper.bal}
          lev={lev} setLev={setLev} qty={qty} setQty={setQty} pct={pct} setPct={setPct}
          maxQty={maxQty} limitPrice={limitPrice} setLimitPrice={setLimitPrice}
          orderTab={orderTab} setOrderTab={setOrderTab} orderType={orderType} setOrderType={setOrderType}
          openSide={openSide}
        />
      </div>

      <Positions t={t} pos={paper.pos} price={price} closePos={closePos} reset={reset} />
    </div>
  )
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[.06em] text-faint">{label}</div>
      <div>{children}</div>
    </div>
  )
}

const TickerStrip = memo(function TickerStrip({ tickers }: { tickers: Ticker[] }) {
  // Content is rendered twice; the track slides -50% then loops → seamless marquee
  return (
    <div className="panel marquee rounded-[14px] py-2.5">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex items-center gap-[22px] pl-[22px]">
            {tickers.map((tk) => (
              <div key={tk.s} className="flex shrink-0 items-center gap-[7px] whitespace-nowrap">
                <span className="text-xs font-bold">{tk.s}</span>
                <span className="font-mono text-xs text-dim">{fNum(tk.p)}</span>
                <span className={'font-mono text-[11.5px] font-semibold ' + (tk.ch >= 0 ? 'text-up' : 'text-down')}>{(tk.ch >= 0 ? '+' : '') + tk.ch.toFixed(2)}%</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
})

const GROUPS = ['0.1', '1', '5', '10', '25', '50', '100', '500', '1000']

interface BookRow { pr: string; sz: string; sum: string; w: number }

function groupBook(raw: BookRaw, price: number, grp: number, N = 13): { asks: BookRow[]; bids: BookRow[] } {
  if (!raw || !raw.asks.length || !price) return { asks: [], bids: [] }
  const dec = grp < 1 ? 1 : 0
  const askMap = new Map<string, number>(), bidMap = new Map<string, number>()
  raw.asks.forEach(([p, q]) => { const b = (Math.ceil(p / grp - 1e-9) * grp).toFixed(2); askMap.set(b, (askMap.get(b) || 0) + q) })
  raw.bids.forEach(([p, q]) => { const b = (Math.floor(p / grp + 1e-9) * grp).toFixed(2); bidMap.set(b, (bidMap.get(b) || 0) + q) })
  const askStart = Math.ceil(price / grp - 1e-9) * grp
  const bidStart = Math.floor(price / grp + 1e-9) * grp
  const la: { pr: number; sz: number; sum: number }[] = [], lb: { pr: number; sz: number; sum: number }[] = []
  for (let i = 0; i < N; i++) {
    const pa = askStart + i * grp; la.push({ pr: pa, sz: askMap.get(pa.toFixed(2)) || 0, sum: 0 })
    const pb = bidStart - i * grp; lb.push({ pr: pb, sz: bidMap.get(pb.toFixed(2)) || 0, sum: 0 })
  }
  let sa = 0; la.forEach((a) => { sa += a.sz; a.sum = sa })
  let sb = 0; lb.forEach((b) => { sb += b.sz; b.sum = sb })
  const mx = Math.max(sa, sb) || 1
  return {
    asks: la.map((a) => ({ pr: a.pr.toFixed(dec), sz: a.sz.toFixed(4), sum: a.sum.toFixed(3), w: a.sum / mx * 100 })).reverse(),
    bids: lb.map((b) => ({ pr: b.pr.toFixed(dec), sz: b.sz.toFixed(4), sum: b.sum.toFixed(3), w: b.sum / mx * 100 })),
  }
}

function BookSide({ rows, ask }: { rows: BookRow[]; ask?: boolean }) {
  const col = ask ? 'var(--down)' : 'var(--up)'
  return (
    <div className="flex flex-col gap-px">
      {rows.map((r, i) => (
        <div key={i} className="relative grid grid-cols-3 overflow-hidden rounded-[3px] py-[2.5px] font-mono text-[11px]">
          <div className="absolute bottom-0 right-0 top-0 transition-all duration-200" style={{ width: r.w.toFixed(1) + '%', background: `color-mix(in srgb,${col} 13%,transparent)` }} />
          <span className="relative" style={{ color: col }}>{r.pr}</span>
          <span className="relative text-right text-dim">{r.sz}</span>
          <span className="relative text-right text-faint">{r.sum}</span>
        </div>
      ))}
    </div>
  )
}

interface OrderBookProps { t: Record<string, string>; m: Snapshot; price: number; chgCol: string; group: number; setGroup: (g: number) => void }

function OrderBook({ t, m, price, chgCol, group, setGroup }: OrderBookProps) {
  const { asks, bids } = useMemo(() => groupBook(m.bookRaw, price, group), [m.bookRaw, price, group])
  return (
    <section className="panel flex flex-col p-3.5">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="text-[13px] font-bold">{t.orderBook}</span>
        <span className="ml-auto font-mono text-[10px] text-accent">{m.bookLive ? '● Binance live' : '● demo data'}</span>
        <select
          value={String(group)} onChange={(e) => setGroup(parseFloat(e.target.value) || 0.1)}
          className="cursor-pointer rounded-lg border border-bd px-1.5 py-1 font-mono text-[11px] text-tx outline-none"
          style={{ backgroundColor: '#52E9C913' }}
        >
          {GROUPS.map((g) => <option key={g} value={g} style={{ background: '#0b201b', color: '#e8fff8' }}>{g}</option>)}
        </select>
      </div>
      <div className="mb-1.5 grid grid-cols-3 text-[10px] uppercase tracking-[.04em] text-faint">
        <span>{t.priceLbl}</span><span className="text-right">{t.sizeLbl}</span><span className="text-right">Sum</span>
      </div>
      <BookSide rows={asks} ask />
      <div className="my-[3px] border-y border-bd py-2">
        <span className="font-mono text-lg font-extrabold" style={{ color: chgCol }}>{fNum(price)}</span>
      </div>
      <BookSide rows={bids} />
    </section>
  )
}

interface OrderFormProps {
  t: Record<string, string>; price: number; bal: number
  lev: number; setLev: (v: number) => void
  qty: number; setQty: (v: number) => void
  pct: number; setPct: (v: number) => void
  maxQty: number
  limitPrice: number; setLimitPrice: (v: number) => void
  orderTab: 'Open' | 'Close'; setOrderTab: (v: 'Open' | 'Close') => void
  orderType: 'Limit' | 'Market'; setOrderType: (v: 'Limit' | 'Market') => void
  openSide: (side: 'long' | 'short') => void
}

function OrderForm({ t, price, bal, lev, setLev, qty, setQty, pct, setPct, maxQty, limitPrice, setLimitPrice, orderTab, setOrderTab, orderType, setOrderType, openSide }: OrderFormProps) {
  const tabCls = (on: boolean) => 'flex-1 cursor-pointer border-x-0 border-t-0 border-b-2 bg-transparent p-[11px] text-sm font-bold ' + (on ? 'border-accent text-tx' : 'border-transparent text-dim')
  const segCls = (on: boolean) => 'flex-1 cursor-pointer rounded-lg border-none p-2 text-[12.5px] font-semibold ' + (on ? 'bg-surface2 text-accent' : 'bg-transparent text-dim')
  const details = [
    { title: t.longDetails, col: 'var(--up)', liq: price * (1 - 1 / lev) },
    { title: t.shortDetails, col: 'var(--down)', liq: price * (1 + 1 / lev) },
  ]
  return (
    <section className="panel flex flex-col gap-[13px] p-4">
      <div className="flex gap-2">
        <span className="flex-1 rounded-[9px] border border-bd bg-surface2 p-2 text-center text-[12.5px] font-semibold">Isolated</span>
        <span className="flex-1 rounded-[9px] border border-bd bg-surface2 p-2 text-center text-[12.5px] font-bold text-accent">{lev}x</span>
      </div>
      <div>
        <div className="mb-1.5 flex justify-between text-[11px] text-dim">
          <span>{t.leverage}</span>
          <span className="font-mono font-bold text-accent">{lev}x</span>
        </div>
        <input type="range" min={1} max={125} value={lev} onChange={(e) => setLev(+e.target.value)} className="h-1 w-full cursor-pointer" />
      </div>
      <div className="flex border-b border-bd">
        <button onClick={() => setOrderTab('Open')} className={tabCls(orderTab === 'Open')}>{t.openTab}</button>
        <button onClick={() => setOrderTab('Close')} className={tabCls(orderTab === 'Close')}>{t.closeTab}</button>
      </div>
      <div className="flex gap-1.5">
        <button onClick={() => setOrderType('Limit')} className={segCls(orderType === 'Limit')}>{t.limit}</button>
        <button onClick={() => setOrderType('Market')} className={segCls(orderType === 'Market')}>{t.market}</button>
      </div>
      <div>
        <div className="mb-[5px] text-[11px] text-dim">{t.priceLbl} (USDT)</div>
        <div className="flex items-center gap-1.5 rounded-[10px] border border-bd bg-surface2 px-3">
          <span className="rounded-[5px] bg-accent px-[5px] py-0.5 text-[9px] font-bold text-[#04140f]">BBO</span>
          <input type="number" value={limitPrice} onChange={(e) => setLimitPrice(+e.target.value || 0)} className="min-w-0 flex-1 border-none bg-transparent py-[11px] text-right font-mono text-sm text-tx outline-none" />
        </div>
      </div>
      <div>
        <div className="mb-[5px] text-[11px] text-dim">{t.qtyLbl} (BTC)</div>
        <input type="number" step={0.001} value={qty} onChange={(e) => setQty(Math.max(0, +e.target.value || 0))} className="w-full rounded-[10px] border border-bd bg-surface2 px-3 py-[11px] text-right font-mono text-sm text-tx outline-none" />
      </div>
      <div>
        <input type="range" min={0} max={100} value={pct} onChange={(e) => { const v = +e.target.value; setPct(v); setQty(+(maxQty * v / 100).toFixed(4)) }} className="h-1 w-full cursor-pointer" />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-faint">
          <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
        </div>
      </div>
      <div className="flex justify-between text-xs">
        <span className="text-dim">{t.available}</span>
        <span className="font-mono font-semibold">{fPrice(bal)}</span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {details.map((d) => (
          <div key={d.title} className="flex flex-col gap-[3px] rounded-[10px] border border-bd px-2.5 py-[9px] text-[10.5px]">
            <div className="mb-0.5 font-bold" style={{ color: d.col }}>{d.title}</div>
            <div className="flex justify-between text-dim"><span>{t.cost}</span><span className="font-mono text-tx">{fPrice(qty * price / lev)}</span></div>
            <div className="flex justify-between text-dim"><span>{t.maxLbl}</span><span className="font-mono text-tx">{maxQty.toFixed(3)}</span></div>
            <div className="flex justify-between text-dim"><span>{t.estLiq}</span><span className="font-mono text-down">{fNum(d.liq)}</span></div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => openSide('long')} className="cursor-pointer rounded-xl border-none bg-up p-3.5 text-[13.5px] font-extrabold text-[#04140f]" style={{ boxShadow: '0 10px 24px -10px var(--up)' }}>{t.buyLong}</button>
        <button onClick={() => openSide('short')} className="cursor-pointer rounded-xl border-none bg-down p-3.5 text-[13.5px] font-extrabold text-white" style={{ boxShadow: '0 10px 24px -10px var(--down)' }}>{t.sellShort}</button>
      </div>
    </section>
  )
}

interface PositionsProps { t: Record<string, string>; pos: PaperPos | null; price: number; closePos: () => void; reset: () => void }

function Positions({ t, pos, price, closePos, reset }: PositionsProps) {
  const cols = '1.5fr 1fr 1.1fr 1.1fr 1.1fr 1.1fr 1.4fr 1.1fr'
  let row: { dir: number; pnl: number; margin: number; roe: number; lq: number; pcol: string; scol: string } | null = null
  if (pos) {
    const dir = pos.side === 'long' ? 1 : -1
    const pnl = pos.size * (price - pos.entry) * dir
    const margin = pos.size * pos.entry / pos.lev
    row = {
      dir, pnl, margin,
      roe: margin ? pnl / margin * 100 : 0,
      lq: pos.side === 'long' ? pos.entry * (1 - 1 / pos.lev) : pos.entry * (1 + 1 / pos.lev),
      pcol: pnl >= 0 ? 'var(--up)' : 'var(--down)',
      scol: pos.side === 'long' ? 'var(--up)' : 'var(--down)',
    }
  }
  return (
    <section className="panel p-4">
      <div className="mb-3 flex items-center gap-4">
        <span className="border-b-2 border-accent pb-1.5 text-[13px] font-bold text-accent">{t.openPositions} ({pos ? 1 : 0})</span>
        <span className="text-[13px] font-semibold text-dim">{t.openOrders} (0)</span>
        <button onClick={reset} className="ml-auto cursor-pointer rounded-lg border border-bd bg-surface2 px-[11px] py-1.5 text-[11px] text-dim">↻ {t.reset}</button>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[780px] gap-2.5 border-b border-bd pb-2.5 text-[10px] uppercase tracking-[.05em] text-faint" style={{ gridTemplateColumns: cols }}>
          <span>{t.symbol}</span><span className="text-right">{t.sizeLbl}</span><span className="text-right">{t.entryPrice}</span><span className="text-right">{t.markPrice}</span><span className="text-right">{t.liqPrice}</span><span className="text-right">{t.marginLbl}</span><span className="text-right">{t.pnl} (ROE%)</span><span className="text-right">{t.action}</span>
        </div>
        {pos && row ? (
          <div className="grid min-w-[780px] items-center gap-2.5 py-3.5" style={{ gridTemplateColumns: cols }}>
            <span className="flex items-center gap-2">
              <span className="font-mono text-[13px] font-bold">BTCUSDT</span>
              <span className="rounded-[5px] px-[7px] py-0.5 text-[10px] font-extrabold uppercase tracking-[.04em]" style={{ background: `color-mix(in srgb,${row.scol} 16%,transparent)`, color: row.scol }}>{pos.side} {pos.lev}x</span>
            </span>
            <span className="text-right font-mono text-[13px] font-semibold" style={{ color: row.scol }}>{(row.dir > 0 ? '' : '-') + pos.size.toFixed(4)}</span>
            <span className="text-right font-mono text-[12.5px]">{fNum(pos.entry)}</span>
            <span className="text-right font-mono text-[12.5px] text-accent">{fNum(price)}</span>
            <span className="text-right font-mono text-[12.5px] text-accent3">{fNum(row.lq)}</span>
            <span className="text-right font-mono text-[12.5px]">{fPrice(row.margin)}</span>
            <span className="text-right leading-[1.35]">
              <span className="font-mono text-[13px] font-bold" style={{ color: row.pcol }}>{(row.pnl >= 0 ? '+' : '') + row.pnl.toFixed(2)} USDT</span><br />
              <span className="font-mono text-[13px] font-bold" style={{ color: row.pcol }}>{(row.roe >= 0 ? '+' : '') + row.roe.toFixed(2)}%</span>
            </span>
            <span className="text-right">
              <button onClick={closePos} className="cursor-pointer rounded-lg border border-down px-3 py-[7px] text-[11px] font-bold text-down" style={{ background: 'color-mix(in srgb,var(--down) 12%,transparent)' }}>{t.mktClose}</button>
            </span>
          </div>
        ) : (
          <div className="p-10 text-center text-[13px] text-dim">{t.noPos2}</div>
        )}
      </div>
    </section>
  )
}
