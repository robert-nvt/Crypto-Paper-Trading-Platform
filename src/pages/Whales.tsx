import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { SYMS } from '../constants'
import { ago, fPrice, fUSD } from '../utils'
import { ExchLogo } from '../components/ExchLogo'

type Dir = 'up' | 'down' | 'neutral'
const fAmt = (v: number, c: string) => (v >= 1 ? v.toFixed(2) : v.toFixed(4)) + ' ' + c
const dirCol = (d: Dir) => (d === 'up' ? 'var(--up)' : d === 'down' ? 'var(--down)' : 'var(--accent)')

function Badge({ txt, d }: { txt: string; d: Dir }) {
  return (
    <span
      className="justify-self-start rounded-md px-2 py-1 text-[10.5px] font-bold uppercase"
      style={{ background: d === 'up' ? 'color-mix(in srgb,var(--up) 16%,transparent)' : d === 'down' ? 'color-mix(in srgb,var(--down) 16%,transparent)' : 'var(--surface2)', color: dirCol(d) }}
    >{txt}</span>
  )
}
const Mono = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => <span className="font-mono text-[12.5px]" style={style}>{children}</span>
const Dim = ({ children }: { children: ReactNode }) => <span className="overflow-hidden text-ellipsis whitespace-nowrap text-xs text-dim">{children}</span>

function ExChip({ name, big }: { name: string; big?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-[7px]">
      <ExchLogo name={name} size={big ? 22 : 18} />
      <span className={'overflow-hidden text-ellipsis whitespace-nowrap ' + (big ? 'text-[13.5px] font-bold text-tx' : 'text-xs text-dim')}>{name}</span>
    </span>
  )
}

function Head({ cols, labels }: { cols: string; labels: { t: string; r?: number }[] }) {
  return (
    <div className="sticky top-0 z-10 grid gap-3 border-b border-bd bg-bg2 px-[18px] py-3 text-[10px] uppercase tracking-[.06em] text-faint" style={{ gridTemplateColumns: cols }}>
      {labels.map((l, i) => <span key={i} className={l.r ? 'text-right' : ''}>{l.t}</span>)}
    </div>
  )
}

function Row({ cols, children }: { cols: string; children: ReactNode }) {
  return <div className="flash-in grid items-center gap-3 border-b border-bd px-[18px] py-3" style={{ gridTemplateColumns: cols }}>{children}</div>
}

const TABS = ['transfers', 'taker', 'limit', 'holdings'] as const
type Tab = typeof TABS[number]

export default function Whales() {
  const { t } = useUI()
  const m = useMarket()
  const [tab, setTab] = useState<Tab>('transfers')
  const [coin, setCoin] = useState('all')
  const [type, setType] = useState('all')
  const [, tick] = useState(0)
  useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(id) }, [])

  const passC = (c: string) => coin === 'all' || c === coin
  const tabLabel: Record<Tab, string> = { transfers: t.wTransfers, taker: t.wTaker, limit: t.wLimit, holdings: t.wHoldings }
  const liveTag = tab === 'taker' ? m.whaleLive : tab === 'limit' ? m.limitLive : false

  // Taker tab reuses the live whale aggTrade stream
  const takerRows = useMemo(() => m.whales.map((w) => ({
    id: w.id, coin: w.sym.replace('USDT', ''), side: w.side, price: w.price, size: w.usd / w.price, usd: w.usd, ex: w.exch, ts: w.ts,
  })), [m.whales])

  const selCls = 'cursor-pointer rounded-[10px] border border-bd bg-surface2 px-3 py-2 text-[13px] font-semibold text-tx outline-none'
  const optStyle: CSSProperties = { background: '#0b201b', color: '#e8fff8' }
  const typeOpts: [string, string][] = tab === 'transfers'
    ? [['all', t.allTypes], ['deposit', t.deposit], ['withdraw', t.withdraw], ['transfer', t.transfer]]
    : [['all', t.allTypes], ['buy', t.buy], ['sell', t.sell]]

  let panel: ReactNode
  if (tab === 'transfers') {
    const cols = '86px .5fr 1.5fr 1fr 1fr .55fr'
    const kindLabel: Record<string, string> = { deposit: t.deposit, withdraw: t.withdraw, transfer: t.transfer }
    const rows = m.transfers.filter((x) => passC(x.coin) && (type === 'all' || x.kind === type))
    panel = (
      <div>
        <Head cols={cols} labels={[{ t: 'Type' }, { t: 'Coin' }, { t: t.from + ' → ' + t.to }, { t: t.amount, r: 1 }, { t: t.value, r: 1 }, { t: t.time, r: 1 }]} />
        {rows.map((x) => {
          const d: Dir = x.kind === 'withdraw' ? 'up' : x.kind === 'deposit' ? 'down' : 'neutral'
          return (
            <Row key={x.id} cols={cols}>
              <Badge txt={kindLabel[x.kind]} d={d} />
              <Mono style={{ fontWeight: 600 }}>{x.coin}</Mono>
              <Dim>{x.from}  →  {x.to}</Dim>
              <Mono style={{ textAlign: 'right' }}>{fAmt(x.amt, x.coin)}</Mono>
              <Mono style={{ textAlign: 'right', fontWeight: 700, color: dirCol(d) }}>{fUSD(x.usd)}</Mono>
              <Mono style={{ textAlign: 'right', color: 'var(--faint)', fontSize: 11.5 }}>{ago(x.ts)}</Mono>
            </Row>
          )
        })}
      </div>
    )
  } else if (tab === 'taker') {
    const cols = '68px .5fr .8fr 1fr .9fr 1fr .55fr'
    const rows = takerRows.filter((x) => passC(x.coin) && (type === 'all' || x.side === type))
    panel = (
      <div>
        <Head cols={cols} labels={[{ t: t.side }, { t: 'Coin' }, { t: t.exchange }, { t: t.priceL, r: 1 }, { t: t.amount, r: 1 }, { t: t.value, r: 1 }, { t: t.time, r: 1 }]} />
        {rows.map((x) => {
          const d: Dir = x.side === 'buy' ? 'up' : 'down'
          return (
            <Row key={x.id} cols={cols}>
              <Badge txt={x.side === 'buy' ? t.buy : t.sell} d={d} />
              <Mono style={{ fontWeight: 600 }}>{x.coin}</Mono>
              <ExChip name={x.ex} />
              <Mono style={{ textAlign: 'right' }}>{fPrice(x.price)}</Mono>
              <Mono style={{ textAlign: 'right' }}>{fAmt(x.size, x.coin)}</Mono>
              <Mono style={{ textAlign: 'right', fontWeight: 700, color: dirCol(d) }}>{fUSD(x.usd)}</Mono>
              <Mono style={{ textAlign: 'right', color: 'var(--faint)', fontSize: 11.5 }}>{ago(x.ts)}</Mono>
            </Row>
          )
        })}
      </div>
    )
  } else if (tab === 'limit') {
    const cols = '68px .5fr .8fr 1fr .9fr 1fr .6fr'
    const rows = m.limitO.filter((x) => passC(x.coin) && (type === 'all' || (x.side === 'bid' ? 'buy' : 'sell') === type))
    panel = (
      <div>
        <Head cols={cols} labels={[{ t: t.side }, { t: 'Coin' }, { t: t.exchange }, { t: t.priceL, r: 1 }, { t: t.amount, r: 1 }, { t: t.value, r: 1 }, { t: t.distance, r: 1 }]} />
        {rows.map((x) => {
          const d: Dir = x.side === 'bid' ? 'up' : 'down'
          return (
            <Row key={x.id} cols={cols}>
              <Badge txt={x.side === 'bid' ? t.bid : t.ask} d={d} />
              <Mono style={{ fontWeight: 600 }}>{x.coin}</Mono>
              <ExChip name={x.ex} />
              <Mono style={{ textAlign: 'right' }}>{fPrice(x.price)}</Mono>
              <Mono style={{ textAlign: 'right' }}>{fAmt(x.size, x.coin)}</Mono>
              <Mono style={{ textAlign: 'right', fontWeight: 700, color: dirCol(d) }}>{fUSD(x.usd)}</Mono>
              <Mono style={{ textAlign: 'right', color: 'var(--faint)' }}>{(x.dist >= 0 ? '+' : '') + x.dist.toFixed(2)}%</Mono>
            </Row>
          )
        })}
      </div>
    )
  } else {
    const cols = '1.3fr 1fr 1fr 1fr .7fr'
    panel = (
      <div>
        <Head cols={cols} labels={[{ t: t.exchange }, { t: 'BTC', r: 1 }, { t: 'ETH', r: 1 }, { t: t.holdingsVal, r: 1 }, { t: t.chg24, r: 1 }]} />
        {m.holdings.map((x) => (
          <Row key={x.exch} cols={cols}>
            <span className="min-w-0"><ExChip name={x.exch} big /></span>
            <Mono style={{ textAlign: 'right' }}>{Math.round(x.btc).toLocaleString()} BTC</Mono>
            <Mono style={{ textAlign: 'right' }}>{Math.round(x.eth).toLocaleString()} ETH</Mono>
            <Mono style={{ textAlign: 'right', fontWeight: 700 }}>{fUSD(x.usd)}</Mono>
            <Mono style={{ textAlign: 'right', color: dirCol(x.change >= 0 ? 'up' : 'down') }}>{(x.change >= 0 ? '+' : '') + x.change.toFixed(2)}%</Mono>
          </Row>
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-[18px]">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">🐳 {t.whalesTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">
          {t.whalesSub}{liveTag && <span className="font-mono font-semibold text-accent"> · ● Binance live</span>}
        </p>
      </div>
      <div className="no-scrollbar flex gap-6 overflow-x-auto border-b border-bd">
        {TABS.map((k) => (
          <button
            key={k} onClick={() => { setTab(k); setType('all') }}
            className={'cursor-pointer whitespace-nowrap border-x-0 border-t-0 border-b-2 bg-transparent px-0.5 py-2.5 text-[13.5px] font-bold ' + (tab === k ? 'border-accent text-accent' : 'border-transparent text-dim')}
          >{tabLabel[k]}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <select value={coin} onChange={(e) => setCoin(e.target.value)} className={selCls}>
          <option value="all" style={optStyle}>{t.allCoins}</option>
          {SYMS.map((s) => <option key={s} value={s} style={optStyle}>{s}</option>)}
        </select>
        {tab !== 'holdings' && (
          <select value={type} onChange={(e) => setType(e.target.value)} className={selCls}>
            {typeOpts.map(([v, l]) => <option key={v} value={v} style={optStyle}>{l}</option>)}
          </select>
        )}
      </div>
      <div className="overflow-hidden rounded-[18px] border border-bd bg-surface shadow-card backdrop-blur-[16px]">
        <div className="max-h-[560px] overflow-y-auto">{panel}</div>
      </div>
    </div>
  )
}
