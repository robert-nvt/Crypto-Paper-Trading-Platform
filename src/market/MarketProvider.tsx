import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { SYMS, TICKER_SYMS } from '../constants'
import { rnd } from '../utils'
import { makeSeed, mkLiq, mkWhale, mkHeatmap, mkBookRaw, mkTransfer, mkLimitO } from './sim'
import type { BookLevel, FeedItem, LimitOrder, Snapshot, Stats, Ticker } from '../types'

const SPOT_WS = 'wss://stream.binance.com:9443'
const FUT_WS = 'wss://fstream.binance.com'
const SPOT_API = 'https://api.binance.com'
const FUT_API = 'https://fapi.binance.com'

interface LiveBuffers {
  connected: boolean
  price: number
  stats: Stats | null
  tickers: Record<string, { p: number; ch: number }>
  bids: Map<string, number>
  asks: Map<string, number>
  depthSynced: boolean
  depthBuf: DepthDiff[]
  lastId: number
  liq: FeedItem[]
  liqLive: boolean
  liqTotal: number
  whales: FeedItem[]
  whaleLive: boolean
  flow: Record<string, { buy: number; sell: number }>
}

interface DepthDiff { u: number; b?: [string, string][]; a?: [string, string][] }

const MarketCtx = createContext<Snapshot | null>(null)
export const useMarket = (): Snapshot => {
  const ctx = useContext(MarketCtx)
  if (!ctx) throw new Error('useMarket must be used within MarketProvider')
  return ctx
}

export function MarketProvider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<Snapshot>(makeSeed)
  const live = useRef<LiveBuffers>({
    connected: false, price: 0, stats: null, tickers: {},
    bids: new Map(), asks: new Map(), depthSynced: false, depthBuf: [], lastId: 0,
    liq: [], liqLive: false, liqTotal: 0,
    whales: [], whaleLive: false,
    flow: {},
  })

  useEffect(() => {
    const L = live.current
    const timers: ReturnType<typeof setTimeout>[] = []
    const sockets: WebSocket[] = []
    let dead = false

    const openWs = (url: string, onmessage: (ev: MessageEvent) => void, onopen?: () => void) => {
      const connect = () => {
        if (dead) return
        let s: WebSocket
        try { s = new WebSocket(url) } catch { return }
        sockets.push(s)
        s.onmessage = onmessage
        if (onopen) s.onopen = onopen
        s.onclose = () => { if (!dead) timers.push(setTimeout(connect, 3000)) }
        s.onerror = () => { try { s.close() } catch { /* noop */ } }
      }
      connect()
    }

    // ---- Spot tickers (BTC drives price/stats, the rest feed the ticker strip) ----
    const tickerStreams = TICKER_SYMS.map((s) => s.toLowerCase() + 'usdt@ticker').join('/')
    openWs(`${SPOT_WS}/stream?streams=${tickerStreams}`, (ev) => {
      try {
        const { data: d } = JSON.parse(ev.data as string)
        if (!d || !d.s) return
        const sym = (d.s as string).replace('USDT', '')
        L.tickers[sym] = { p: +d.c, ch: +d.P }
        if (sym === 'BTC') {
          L.price = +d.c
          L.stats = { high: +d.h, low: +d.l, vol: +d.v, chg: +d.P }
          L.connected = true
        }
      } catch { /* noop */ }
    })

    // ---- BTCUSDT order book: diff stream + REST snapshot sync ----
    const applyDiff = (d: DepthDiff) => {
      ;(d.b || []).forEach((l) => { const q = +l[1]; if (q === 0) L.bids.delete(l[0]); else L.bids.set(l[0], q) })
      ;(d.a || []).forEach((l) => { const q = +l[1]; if (q === 0) L.asks.delete(l[0]); else L.asks.set(l[0], q) })
      L.lastId = d.u
    }
    const snapshotBook = () => {
      fetch(`${SPOT_API}/api/v3/depth?symbol=BTCUSDT&limit=1000`)
        .then((r) => r.json())
        .then((d) => {
          if (dead) return
          if (!d || !d.bids) { timers.push(setTimeout(snapshotBook, 2500)); return }
          L.bids = new Map(d.bids.map((l: [string, string]) => [l[0], +l[1]]))
          L.asks = new Map(d.asks.map((l: [string, string]) => [l[0], +l[1]]))
          L.lastId = d.lastUpdateId
          L.depthBuf.forEach((diff) => { if (diff.u > L.lastId) applyDiff(diff) })
          L.depthBuf = []
          L.depthSynced = true
        })
        .catch(() => { if (!dead) timers.push(setTimeout(snapshotBook, 2500)) })
    }
    openWs(`${SPOT_WS}/ws/btcusdt@depth@100ms`, (ev) => {
      try {
        const d = JSON.parse(ev.data as string) as DepthDiff
        if (!L.depthSynced) { if (L.depthBuf.length < 600) L.depthBuf.push(d) }
        else applyDiff(d)
      } catch { /* noop */ }
    }, () => { L.depthSynced = false; L.depthBuf = []; snapshotBook() })

    // ---- Real liquidations: Binance futures force orders (all symbols) ----
    openWs(`${FUT_WS}/ws/!forceOrder@arr`, (ev) => {
      try {
        const m = JSON.parse(ev.data as string)
        const o = m.o || (m.data && m.data.o)
        if (!o || !o.s || !o.s.endsWith('USDT')) return
        const price = +o.ap || +o.p
        const usd = price * (+o.q || +o.z || 0)
        if (!usd) return
        L.liqLive = true
        L.liqTotal += usd
        L.liq.unshift({
          id: (o.T || Date.now()) + o.s + usd, exch: 'Binance', sym: o.s,
          side: o.S === 'SELL' ? 'long' : 'short', price, usd, ts: o.T || Date.now(),
        })
        L.liq = L.liq.slice(0, 30)
      } catch { /* noop */ }
    })

    // ---- Whale trades: large futures aggTrades on the main symbols ----
    const whaleStreams = SYMS.map((s) => s.toLowerCase() + 'usdt@aggTrade').join('/')
    openWs(`${FUT_WS}/stream?streams=${whaleStreams}`, (ev) => {
      try {
        const { data: d } = JSON.parse(ev.data as string)
        if (!d || !d.p) return
        const usd = +d.p * +d.q
        // Rolling taker buy/sell flow per symbol → live long/short ratio
        const f = L.flow[d.s] || (L.flow[d.s] = { buy: 0, sell: 0 })
        if (d.m) f.sell += usd; else f.buy += usd
        if (usd < 30000) return
        L.whaleLive = true
        L.whales.unshift({
          id: d.a || Math.random(), exch: 'Binance', sym: d.s,
          side: d.m ? 'sell' : 'buy', price: +d.p, usd, ts: d.T || Date.now(),
        })
        L.whales = L.whales.slice(0, 40)
      } catch { /* noop */ }
    })

    // ---- Fast flush: merge live buffers into React state (~2 fps, smooth & cheap) ----
    timers.push(setInterval(() => {
      if (!L.connected && !L.liqLive && !L.whaleLive) return
      setSnap((s) => {
        const next = { ...s }
        if (L.connected) {
          next.price = L.price
          next.liveOn = true
          next.stats = L.stats || s.stats
          next.tickers = s.tickers.map((tk: Ticker) => (L.tickers[tk.s] ? { ...tk, p: L.tickers[tk.s].p, ch: L.tickers[tk.s].ch } : tk))
        }
        if (L.depthSynced && L.asks.size) {
          const asks: BookLevel[] = [], bids: BookLevel[] = []
          L.asks.forEach((q, p) => { if (q > 0) asks.push([+p, q]) })
          L.bids.forEach((q, p) => { if (q > 0) bids.push([+p, q]) })
          asks.sort((a, b) => a[0] - b[0])
          bids.sort((a, b) => b[0] - a[0])
          next.bookRaw = { asks: asks.slice(0, 700), bids: bids.slice(0, 700) }
          next.bookLive = true
          // Real large limit orders ("walls") straight from the live BTC book
          const mid = L.price
          if (mid) {
            const walls = (arr: BookLevel[], side: 'bid' | 'ask'): LimitOrder[] => arr
              .filter(([p, q]) => p * q >= 400000)
              .slice(0, 12)
              .map(([p, q]) => ({ id: side + p, coin: 'BTC', side, price: p, size: q, usd: p * q, ex: 'Binance', dist: (p - mid) / mid * 100 }))
            const real = [...walls(next.bookRaw.bids, 'bid'), ...walls(next.bookRaw.asks, 'ask')].sort((a, b) => b.usd - a.usd).slice(0, 18)
            if (real.length >= 5) { next.limitO = real; next.limitLive = true }
          }
        }
        if (L.liqLive) { next.liq = [...L.liq]; next.liqLive = true; next.liqTotal = L.liqTotal }
        if (L.whaleLive) { next.whales = [...L.whales]; next.whaleLive = true }
        // Live long/short bars from decayed taker flow (half-life ~35s).
        // Merged per symbol so bars start moving as soon as any pair has flow.
        const flowLong = new Map<string, number>()
        SYMS.forEach((sym) => {
          const f = L.flow[sym + 'USDT']
          if (!f) return
          f.buy *= 0.99; f.sell *= 0.99
          const tot = f.buy + f.sell
          if (tot > 5000) flowLong.set(sym + 'USDT', Math.min(97, Math.max(3, Math.round(f.buy / tot * 100))))
        })
        if (flowLong.size) {
          next.ls = s.ls.map((r) => (flowLong.has(r.sym) ? { ...r, long: flowLong.get(r.sym)!, short: 100 - flowLong.get(r.sym)! } : r))
          if (flowLong.size >= 3) next.lsLive = true
        }
        return next
      })
    }, 500))

    // ---- Slow sim tick: animates whatever has no live source (offline fallback) ----
    timers.push(setInterval(() => {
      setSnap((s) => {
        const next = { ...s, heatmap: mkHeatmap() }
        if (!L.connected) {
          next.price = Math.round(s.price * rnd(0.9985, 1.0015))
          next.tickers = s.tickers.map((tk) => ({ ...tk, p: tk.p * rnd(0.9994, 1.0006) }))
          next.stats = { ...s.stats, chg: s.stats.chg + rnd(-0.05, 0.05) }
        }
        if (!L.depthSynced) next.bookRaw = mkBookRaw(next.price)
        if (!L.liqLive && Math.random() > 0.45) next.liq = [mkLiq(), ...s.liq].slice(0, 30)
        if (!L.whaleLive && Math.random() > 0.4) next.whales = [mkWhale(), ...s.whales].slice(0, 40)
        if (!s.lsLive) next.ls = s.ls.map((r) => {
          const long = Math.min(97, Math.max(3, r.long + Math.round(rnd(-2, 2))))
          return { ...r, long, short: 100 - long }
        })
        if (!s.domLive) {
          const btc = Math.min(70, Math.max(45, s.dom.btc + rnd(-0.08, 0.08)))
          const eth = Math.min(25, Math.max(10, s.dom.eth + rnd(-0.05, 0.05)))
          next.dom = { btc, eth, others: 100 - btc - eth }
        }
        if (Math.random() > 0.5) next.transfers = [mkTransfer(), ...s.transfers].slice(0, 18)
        if (!s.limitLive && Math.random() > 0.5) next.limitO = [mkLimitO(), ...s.limitO].slice(0, 18)
        next.holdings = s.holdings.map((h) => ({ ...h, change: Math.min(4, Math.max(-4, h.change + rnd(-0.12, 0.12))) }))
        next.priceHist = [...s.priceHist.slice(-119), next.price]
        return next
      })
    }, 1600))

    // ---- REST polls: funding, dominance, fear & greed, open interest ----
    const poll = (fn: () => void, ms: number) => { fn(); timers.push(setInterval(fn, ms)) }

    poll(async () => {
      try {
        const r = await fetch(`${FUT_API}/fapi/v1/premiumIndex`)
        const arr = await r.json()
        if (!Array.isArray(arr)) return
        const bySym = new Map(arr.map((x) => [x.symbol, x]))
        const funding = SYMS.map((s) => bySym.get(s + 'USDT'))
          .filter(Boolean)
          .map((x) => ({ sym: x.symbol as string, rate: +x.lastFundingRate, next: +x.nextFundingTime }))
        if (funding.length && !dead) setSnap((s) => ({ ...s, funding, fundingLive: true }))
      } catch { /* noop */ }
    }, 60000)

    // Dominance: CoinPaprika primary (generous rate limits), CoinGecko fallback
    poll(async () => {
      try {
        const [g, e] = await Promise.all([
          fetch('https://api.coinpaprika.com/v1/global').then((r) => r.json()),
          fetch('https://api.coinpaprika.com/v1/tickers/eth-ethereum').then((r) => r.json()),
        ])
        const btc = +g.bitcoin_dominance_percentage
        const eth = e.quotes && g.market_cap_usd ? e.quotes.USD.market_cap / g.market_cap_usd * 100 : 0
        if (btc > 0 && eth > 0 && !dead) {
          setSnap((s) => ({ ...s, dom: { btc, eth, others: 100 - btc - eth }, domLive: true }))
          return
        }
      } catch { /* noop */ }
      try {
        const r = await fetch('https://api.coingecko.com/api/v3/global')
        const j = await r.json()
        const m = j.data && j.data.market_cap_percentage
        if (m && m.btc && !dead) setSnap((s) => ({ ...s, dom: { btc: m.btc, eth: m.eth, others: 100 - m.btc - m.eth }, domLive: true }))
      } catch { /* noop */ }
    }, 90000)

    poll(async () => {
      try {
        const r = await fetch('https://api.alternative.me/fng/?limit=1')
        const j = await r.json()
        const v = j.data && j.data[0]
        if (v && !dead) setSnap((s) => ({ ...s, fearGreed: { v: +v.value, label: v.value_classification }, fgLive: true }))
      } catch { /* noop */ }
    }, 300000)

    poll(async () => {
      try {
        const r = await fetch(`${FUT_API}/fapi/v1/openInterest?symbol=BTCUSDT`)
        const j = await r.json()
        if (j.openInterest && !dead) setSnap((s) => ({ ...s, oiBtc: +j.openInterest }))
      } catch { /* noop */ }
    }, 45000)

    return () => {
      dead = true
      timers.forEach((t) => { clearTimeout(t); clearInterval(t) })
      sockets.forEach((s) => { try { s.onclose = null; s.close() } catch { /* noop */ } })
    }
  }, [])

  return <MarketCtx.Provider value={snap}>{children}</MarketCtx.Provider>
}
