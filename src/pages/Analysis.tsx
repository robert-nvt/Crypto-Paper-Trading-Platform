import { useEffect, useMemo, useRef, useState } from 'react'
import { useUI } from '../App'
import { useMarket } from '../market/MarketProvider'
import { fPrice } from '../utils'
import type { Kline } from '../types'

const rsiOf = (cl: number[]): number => {
  if (cl.length < 15) return 50
  let g = 0, l = 0
  for (let i = cl.length - 14; i < cl.length; i++) {
    const ch = cl[i] - cl[i - 1]
    if (ch >= 0) g += ch; else l -= ch
  }
  return l === 0 ? 100 : 100 - 100 / (1 + g / l)
}

interface Ctx2D { x: CanvasRenderingContext2D; W: number; H: number }

const setupCanvas = (cv: HTMLCanvasElement): Ctx2D | null => {
  const r = cv.getBoundingClientRect()
  if (r.width < 10) return null
  const dpr = window.devicePixelRatio || 1
  cv.width = r.width * dpr
  cv.height = r.height * dpr
  const x = cv.getContext('2d')
  if (!x) return null
  x.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { x, W: r.width, H: r.height }
}
const cssVar = (el: Element, n: string, f: string) => getComputedStyle(el).getPropertyValue(n).trim() || f

function drawArea(cv: HTMLCanvasElement, closes: number[]) {
  const c = setupCanvas(cv); if (!c || closes.length < 2) return
  const { x, W, H } = c
  const acc = cssVar(cv, '--accent', '#2ee6a6')
  x.clearRect(0, 0, W, H)
  const mn = Math.min(...closes), mx = Math.max(...closes), rg = mx - mn || 1, pad = 8
  const yy = (v: number) => pad + (mx - v) / rg * (H - 2 * pad)
  const xx = (i: number) => i / (closes.length - 1) * W
  x.strokeStyle = 'rgba(130,175,165,0.10)'; x.lineWidth = 1
  for (let i = 0; i <= 3; i++) { const y = pad + (H - 2 * pad) * i / 3; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke() }
  const grd = x.createLinearGradient(0, 0, 0, H)
  grd.addColorStop(0, 'rgba(46,230,166,0.28)'); grd.addColorStop(1, 'rgba(46,230,166,0)')
  x.beginPath(); x.moveTo(0, H)
  closes.forEach((v, i) => x.lineTo(xx(i), yy(v)))
  x.lineTo(W, H); x.closePath(); x.fillStyle = grd; x.fill()
  x.beginPath()
  closes.forEach((v, i) => { const X = xx(i), Y = yy(v); if (i) x.lineTo(X, Y); else x.moveTo(X, Y) })
  x.strokeStyle = acc; x.lineWidth = 1.6; x.stroke()
  // MA20 dashed
  x.beginPath(); let started = false
  closes.forEach((_, i) => {
    if (i < 19) return
    let s = 0; for (let j = i - 19; j <= i; j++) s += closes[j]
    const X = xx(i), Y = yy(s / 20)
    if (started) x.lineTo(X, Y); else { x.moveTo(X, Y); started = true }
  })
  x.strokeStyle = cssVar(cv, '--accent3', '#ffc24a'); x.lineWidth = 1.2; x.setLineDash([4, 3]); x.stroke(); x.setLineDash([])
}

function drawVol(cv: HTMLCanvasElement, kl: Kline[]) {
  const c = setupCanvas(cv); if (!c || !kl.length) return
  const { x, W, H } = c
  x.clearRect(0, 0, W, H)
  const mx = Math.max(...kl.map((k) => k.v)) || 1, bw = W / kl.length
  kl.forEach((k, i) => {
    const h = (k.v / mx) * (H - 6)
    x.fillStyle = k.c >= k.o ? 'rgba(46,230,166,0.55)' : 'rgba(255,107,138,0.55)'
    x.fillRect(i * bw, H - h, Math.max(1, bw * 0.72), h)
  })
}

function drawRsi(cv: HTMLCanvasElement, closes: number[]) {
  const c = setupCanvas(cv); if (!c || closes.length < 16) return
  const { x, W, H } = c
  x.clearRect(0, 0, W, H)
  const acc = cssVar(cv, '--accent2', '#2dd4ff')
  const series = closes.map((_, i) => {
    if (i < 14) return null
    let g = 0, l = 0
    for (let j = i - 13; j <= i; j++) { const ch = closes[j] - closes[j - 1]; if (ch >= 0) g += ch; else l -= ch }
    return l === 0 ? 100 : 100 - 100 / (1 + g / l)
  })
  const yy = (v: number) => 4 + (100 - v) / 100 * (H - 8)
  const xx = (i: number) => i / (closes.length - 1) * W
  x.strokeStyle = 'rgba(130,175,165,0.18)'; x.lineWidth = 1; x.setLineDash([4, 3])
  ;[30, 50, 70].forEach((l) => { x.beginPath(); x.moveTo(0, yy(l)); x.lineTo(W, yy(l)); x.stroke() })
  x.setLineDash([])
  x.beginPath(); let started = false
  series.forEach((v, i) => {
    if (v == null) return
    const X = xx(i), Y = yy(v)
    if (started) x.lineTo(X, Y); else { x.moveTo(X, Y); started = true }
  })
  x.strokeStyle = acc; x.lineWidth = 1.6; x.stroke()
}

export default function Analysis() {
  const { t, lang, theme } = useUI()
  const m = useMarket()
  const [kl, setKl] = useState<Kline[] | null>(null)
  const areaRef = useRef<HTMLCanvasElement>(null)
  const volRef = useRef<HTMLCanvasElement>(null)
  const rsiRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let dead = false
    const load = () =>
      fetch('https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1h&limit=120')
        .then((r) => r.json())
        .then((d) => {
          if (!dead && Array.isArray(d) && d.length > 30) setKl(d.map((k: string[]) => ({ t: +k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5] })))
        })
        .catch(() => { /* noop */ })
    load()
    const id = setInterval(load, 30000)
    return () => { dead = true; clearInterval(id) }
  }, [])

  // Live closes: replace the last candle close with the streaming price
  const closes = useMemo(() => {
    if (!kl) return m.priceHist
    const c = kl.map((k) => k.c)
    if (m.liveOn && m.price) c[c.length - 1] = m.price
    return c
  }, [kl, m.price, m.liveOn, m.priceHist])

  useEffect(() => {
    const draw = () => {
      if (areaRef.current) drawArea(areaRef.current, closes)
      if (kl && volRef.current) drawVol(volRef.current, kl)
      if (rsiRef.current) drawRsi(rsiRef.current, closes)
    }
    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [kl, closes, theme])

  const p = m.price
  const rsi = Math.round(rsiOf(closes))
  const stats = useMemo(() => {
    if (!kl) return { macdUp: true, uptrend: true, vol: 2.8, r1: p * 1.022, r2: p * 1.045, s1: p * 0.978, s2: p * 0.955 }
    const cl = kl.map((k) => k.c)
    const ema = (n: number) => { const k2 = 2 / (n + 1); return cl.reduce((acc, c, i) => (i === 0 ? c : c * k2 + acc * (1 - k2)), 0) }
    const sma50 = cl.slice(-50).reduce((a, b) => a + b, 0) / Math.min(50, cl.length)
    let sq = 0
    for (let i = cl.length - 24; i < cl.length; i++) { const r = Math.log(cl[i] / cl[i - 1]); sq += r * r }
    return {
      macdUp: ema(12) >= ema(26), uptrend: cl[cl.length - 1] >= sma50, vol: Math.sqrt(sq) * 100,
      r1: Math.max(...kl.slice(-24).map((k) => k.h)), r2: Math.max(...kl.slice(-72).map((k) => k.h)),
      s1: Math.min(...kl.slice(-24).map((k) => k.l)), s2: Math.min(...kl.slice(-72).map((k) => k.l)),
    }
  }, [kl, p])

  const indicators = [
    { label: 'RSI (14)', value: String(rsi), sub: rsi > 70 ? 'Overbought' : rsi < 30 ? 'Oversold' : lang === 'vi' ? 'Trung tính' : 'Neutral', col: rsi > 70 ? 'var(--down)' : rsi < 30 ? 'var(--up)' : 'var(--accent)' },
    { label: 'MACD', value: stats.macdUp ? (lang === 'vi' ? 'Tăng' : 'Bullish') : (lang === 'vi' ? 'Giảm' : 'Bearish'), sub: '12/26/9', col: stats.macdUp ? 'var(--up)' : 'var(--down)' },
    { label: lang === 'vi' ? 'Xu hướng' : 'Trend', value: stats.uptrend ? (lang === 'vi' ? 'Tăng' : 'Uptrend') : (lang === 'vi' ? 'Giảm' : 'Downtrend'), sub: '1H · SMA50', col: stats.uptrend ? 'var(--up)' : 'var(--down)' },
    { label: lang === 'vi' ? 'Biến động' : 'Volatility', value: stats.vol.toFixed(1) + '%', sub: '24h', col: 'var(--accent3)' },
  ]

  const lvl = {
    res: { col: 'var(--down)', bg: 'color-mix(in srgb,var(--down) 7%,transparent)', brd: 'rgba(255,91,120,.18)' },
    sup: { col: 'var(--up)', bg: 'color-mix(in srgb,var(--up) 7%,transparent)', brd: 'rgba(26,217,154,.18)' },
    now: { col: 'var(--accent)', bg: 'var(--surface2)', brd: 'var(--border2)' },
  }
  const levels: { k: string; v: string; t: keyof typeof lvl }[] = [
    { k: 'R2', v: fPrice(stats.r2), t: 'res' }, { k: 'R1', v: fPrice(stats.r1), t: 'res' },
    { k: lang === 'vi' ? 'Giá' : 'Price', v: fPrice(p), t: 'now' },
    { k: 'S1', v: fPrice(stats.s1), t: 'sup' }, { k: 'S2', v: fPrice(stats.s2), t: 'sup' },
  ]

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">📊 {t.analysisTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">
          {t.analysisSub}{kl && <span className="font-mono font-semibold text-accent"> · ● Binance live</span>}
        </p>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))' }}>
        {indicators.map((i) => (
          <div key={i.label} className="card rounded-[18px] p-5">
            <div className="mb-2 text-xs text-dim">{i.label}</div>
            <div className="font-mono text-[26px] font-bold" style={{ color: i.col }}>{i.value}</div>
            <div className="mt-1 text-xs text-faint">{i.sub}</div>
          </div>
        ))}
      </div>
      <div className="grid items-stretch gap-[18px]" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <section className="card flex min-w-0 flex-col gap-3.5 p-6">
          <div className="flex items-baseline justify-between">
            <div className="text-[15px] font-bold">BTCUSDT · 1H · <span className="text-accent3">MA20</span></div>
            <div className="font-mono font-bold text-accent">{fPrice(p)}</div>
          </div>
          <canvas ref={areaRef} className="block w-full rounded-[14px] border border-bd bg-surface2" style={{ height: 250 }} />
        </section>
        <section className="card p-6">
          <div className="mb-4 text-[15px] font-bold">{t.analysisTitle} · S/R</div>
          <div className="flex flex-col gap-2">
            {levels.map((l) => {
              const s = lvl[l.t]
              return (
                <div key={l.k} className="flex items-center justify-between rounded-[11px] border px-3.5 py-[11px] font-mono" style={{ background: s.bg, borderColor: s.brd }}>
                  <span className="font-bold" style={{ color: s.col }}>{l.k}</span>
                  <span className="font-semibold" style={{ color: s.col }}>{l.v}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
      <div className="grid gap-[18px]" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
        <section className="card p-6">
          <div className="mb-3.5 text-[15px] font-bold">{t.volume24} · 1H</div>
          <canvas ref={volRef} className="block w-full" style={{ height: 170 }} />
        </section>
        <section className="card p-6">
          <div className="mb-3.5 flex items-baseline justify-between">
            <span className="text-[15px] font-bold">RSI (14)</span>
            <span className="font-mono font-bold text-accent2">{kl ? rsi : '—'}</span>
          </div>
          <canvas ref={rsiRef} className="block w-full" style={{ height: 170 }} />
        </section>
      </div>
    </div>
  )
}
