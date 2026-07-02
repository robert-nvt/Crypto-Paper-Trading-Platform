import { useEffect, useState } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { VOL } from '../constants'
import { fUSD } from '../utils'
import { Exchange } from '../components/ExchLogo'

interface LiveEx { name: string; btc: number; img?: string }
interface VolRow { name: string; vol: number; img?: string; change?: number }

// Module-level cache so live volumes persist across tab switches.
let volCache: LiveEx[] | null = null

export default function Volume() {
  const { t } = useUI()
  const m = useMarket()
  const [ex, setEx] = useState<LiveEx[] | null>(volCache)

  useEffect(() => {
    let dead = false
    const load = () =>
      fetch('https://api.coingecko.com/api/v3/exchanges?per_page=8&page=1')
        .then((r) => r.json())
        .then((j) => {
          if (dead || !Array.isArray(j) || !j.length) return
          volCache = j
            .filter((e: { trade_volume_24h_btc: number }) => e.trade_volume_24h_btc > 0)
            .slice(0, 6)
            .map((e: { name: string; trade_volume_24h_btc: number; image?: string }) => ({ name: e.name, btc: e.trade_volume_24h_btc, img: e.image }))
          setEx(volCache)
        })
        .catch(() => { /* noop */ })
    load()
    const id = setInterval(load, 120000)
    return () => { dead = true; clearInterval(id) }
  }, [])

  const live = !!ex
  const rows: VolRow[] = live
    ? ex!.map((e) => ({ name: e.name, vol: e.btc * m.price, img: e.img }))
    : VOL.map((v) => ({ name: v.name, vol: v.vol, change: v.change }))
  const total = rows.reduce((a, b) => a + b.vol, 0)
  const maxVol = Math.max(...rows.map((r) => r.vol))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">📈 {t.volumeTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">
          {t.volumeSub}{live && <span className="font-semibold text-accent"> · ● live</span>}
        </p>
      </div>
      <section className="card p-6">
        <div className="mb-5 flex items-baseline justify-between">
          <div className="text-[15px] font-bold">{t.exchangeL} · {t.volume24}</div>
          <div className="font-mono text-xl font-bold text-accent">{fUSD(total)}</div>
        </div>
        <div className="flex flex-col gap-[18px]">
          {rows.map((v) => {
            const share = total ? v.vol / total * 100 : 0
            return (
              <div key={v.name}>
                <div className="mb-[7px] flex items-baseline justify-between">
                  <Exchange name={v.name} img={v.img} size={18} style={{ fontWeight: 600, fontSize: 14 }} />
                  <span className="font-mono text-[13px]">
                    <span className="text-dim">{fUSD(v.vol)}</span>&nbsp;&nbsp;
                    {live
                      ? <span className="font-semibold text-accent">{share.toFixed(1)}%</span>
                      : <span className={'font-semibold ' + ((v.change ?? 0) >= 0 ? 'text-up' : 'text-down')}>{((v.change ?? 0) >= 0 ? '+' : '') + v.change}%</span>}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-[7px] bg-surface2">
                  <div className="h-full rounded-[7px] transition-all duration-500" style={{ width: (maxVol ? v.vol / maxVol * 100 : 0) + '%', background: 'linear-gradient(90deg,var(--accent),var(--accent3))' }} />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
