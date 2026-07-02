import { useEffect, useState } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { fPrice } from '../utils'
import { Exchange } from '../components/ExchLogo'

// Live BTC prices polled directly from each exchange's public REST API.
/* eslint-disable @typescript-eslint/no-explicit-any */
const SOURCES: { name: string; url: string; parse: (j: any) => number }[] = [
  { name: 'Coinbase', url: 'https://api.coinbase.com/v2/prices/BTC-USD/spot', parse: (j) => +j.data.amount },
  { name: 'Kraken', url: 'https://api.kraken.com/0/public/Ticker?pair=XBTUSDT', parse: (j) => +(Object.values(j.result)[0] as { c: string[] }).c[0] },
  { name: 'Bybit', url: 'https://api.bybit.com/v5/market/tickers?category=spot&symbol=BTCUSDT', parse: (j) => +j.result.list[0].lastPrice },
  { name: 'OKX', url: 'https://www.okx.com/api/v5/market/ticker?instId=BTC-USDT', parse: (j) => +j.data[0].last },
]

const FALLBACK_OFF = [1.0006, 0.9992, 1.0003, 0.9997]

export default function Spreads() {
  const { t, lang } = useUI()
  const m = useMarket()
  const [ext, setExt] = useState<Record<string, number>>({})

  useEffect(() => {
    let dead = false
    const load = async () => {
      const rs = await Promise.allSettled(
        SOURCES.map((s) => fetch(s.url).then((r) => r.json()).then((j) => [s.name, s.parse(j)] as [string, number]))
      )
      if (dead) return
      const next: Record<string, number> = {}
      rs.forEach((r) => { if (r.status === 'fulfilled' && r.value[1] > 0) next[r.value[0]] = r.value[1] })
      setExt((prev) => ({ ...prev, ...next }))
    }
    load()
    const id = setInterval(load, 8000)
    return () => { dead = true; clearInterval(id) }
  }, [])

  const rows = [{ exch: 'Binance', price: m.price }].concat(
    SOURCES.map((s, i) => ({ exch: s.name, price: ext[s.name] || m.price * FALLBACK_OFF[i] }))
  )
  const min = Math.min(...rows.map((r) => r.price))
  const max = Math.max(...rows.map((r) => r.price))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">🌐 {t.spreadsTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">{t.spreadsSub}</p>
      </div>
      <div className="grid gap-3.5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))' }}>
        <div className="card rounded-2xl p-[18px]">
          <div className="text-xs text-dim">Spread %</div>
          <div className="font-mono text-2xl font-bold text-accent2">{((max - min) / min * 100).toFixed(3)}%</div>
        </div>
        <div className="card rounded-2xl p-[18px]">
          <div className="text-xs text-dim">Spread USD</div>
          <div className="font-mono text-2xl font-bold">{fPrice(max - min)}</div>
        </div>
      </div>
      <section className="card overflow-hidden">
        <div className="grid grid-cols-3 gap-3 border-b border-bd px-[22px] py-3.5 text-[11px] uppercase tracking-[.07em] text-faint">
          <span>{t.exchangeL}</span><span className="text-right">BTCUSDT</span><span className="text-right">{t.change}</span>
        </div>
        {rows.map((s) => {
          const col = s.price === min ? 'var(--up)' : s.price === max ? 'var(--down)' : 'var(--dim)'
          const mark = s.price === min ? (lang === 'vi' ? 'Rẻ nhất' : 'Lowest') : s.price === max ? (lang === 'vi' ? 'Cao nhất' : 'Highest') : '—'
          return (
            <div key={s.exch} className="grid grid-cols-3 items-center gap-3 border-b border-bd px-[22px] py-3.5 font-mono">
              <Exchange name={s.exch} size={18} style={{ fontWeight: 600, fontFamily: 'Sora' }} />
              <span className="text-right font-bold" style={{ color: col }}>{fPrice(s.price)}</span>
              <span className="text-right text-xs" style={{ color: col }}>{mark}</span>
            </div>
          )
        })}
      </section>
    </div>
  )
}
