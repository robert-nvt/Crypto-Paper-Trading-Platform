// Simulated fallback data — shown until the live Binance streams take over,
// and kept animating if the network is unavailable.
import { SYMS, TICKER_SYMS, EXCH } from '../constants'
import { rnd, pick } from '../utils'
import type { BookRaw, FeedItem, HeatCell, Holding, LimitOrder, Snapshot, Transfer, TransferKind } from '../types'

const BASE: Record<string, number> = { BTC: 100000, ETH: 3400, SOL: 170, BNB: 620, XRP: 1.9, DOGE: 0.2, TRX: 0.32, LINK: 18, DOT: 6.4 }

export const symPrice = (s: string): number => (BASE[s] || 1) * rnd(0.998, 1.002)

export const mkLiq = (): FeedItem => {
  const s = pick(SYMS)
  return {
    id: Math.random(), exch: pick(EXCH), sym: s + 'USDT',
    side: Math.random() > 0.5 ? 'long' : 'short',
    price: symPrice(s), usd: Math.round(rnd(5, 520)) * 1000, ts: Date.now(),
  }
}

export const mkWhale = (ts?: number): FeedItem => {
  const s = pick(SYMS)
  return {
    id: Math.random(), exch: pick(EXCH), sym: s + 'USDT',
    side: Math.random() > 0.5 ? 'buy' : 'sell',
    price: symPrice(s), usd: Math.round(rnd(30, 1400)) * 1000, ts: ts || Date.now(),
  }
}

export const mkHeatmap = (): HeatCell[] =>
  Array.from({ length: 42 }, (_, i) => {
    const d = Math.abs(i - 21) / 21
    const intensity = Math.max(0, 1 - d) * rnd(0.5, 1) + rnd(0, 0.25)
    return {
      longH: rnd(15, 90) * (i > 21 ? 1 : 0.6) + '%',
      shortH: rnd(15, 90) * (i < 21 ? 1 : 0.6) + '%',
      longO: (0.35 + intensity * 0.6).toFixed(2),
      shortO: (0.35 + intensity * 0.6).toFixed(2),
    }
  })

export const mkTransfer = (): Transfer => {
  const s = pick(SYMS)
  const kind = pick<TransferKind>(['deposit', 'withdraw', 'transfer'])
  const usd = Math.round(rnd(1, 260)) * 100000
  const ex = pick(EXCH)
  const from = kind === 'withdraw' ? ex : kind === 'deposit' ? 'Unknown Wallet' : '0x' + Math.floor(rnd(1000, 9999)) + '…c2a'
  const to = kind === 'withdraw' ? 'Unknown Wallet' : kind === 'deposit' ? ex : 'Cold Storage'
  return { id: Math.random(), coin: s, kind, amt: usd / symPrice(s), usd, from, to, ts: Date.now() }
}

export const mkLimitO = (): LimitOrder => {
  const s = pick(SYMS)
  const side = Math.random() > 0.5 ? 'bid' : 'ask'
  const usd = Math.round(rnd(5, 420)) * 100000
  const price = symPrice(s)
  return { id: Math.random(), coin: s, side, price, size: usd / price, usd, ex: pick(EXCH), dist: (side === 'bid' ? -1 : 1) * rnd(0.05, 3.4) }
}

export const mkHoldings = (): Holding[] => {
  const base: [string, number, number][] = [['Binance', 582000, 4200000], ['Coinbase', 690000, 2900000], ['OKX', 122000, 1800000], ['Bybit', 61000, 900000], ['Bitget', 38000, 540000], ['Kraken', 158000, 1300000]]
  return base.map((x) => ({ exch: x[0], btc: x[1], eth: x[2], usd: x[1] * BASE.BTC + x[2] * BASE.ETH, change: rnd(-2.5, 2.5) }))
}

// Raw [price, qty] levels, same shape as the live depth feed
export const mkBookRaw = (price: number): BookRaw => {
  const asks: [number, number][] = [], bids: [number, number][] = []
  let pa = price, pb = price
  for (let i = 0; i < 60; i++) {
    pa += rnd(0.4, 3); asks.push([pa, +rnd(0.001, 0.95).toFixed(4)])
    pb -= rnd(0.4, 3); bids.push([pb, +rnd(0.001, 2.9).toFixed(4)])
  }
  return { asks, bids }
}

export const makeSeed = (): Snapshot => {
  const price = BASE.BTC
  return {
    price,
    liveOn: false,
    stats: { high: price * 1.016, low: price * 0.984, vol: 24800, chg: rnd(0.4, 2.4) },
    tickers: TICKER_SYMS.map((s) => ({ s, p: BASE[s], ch: rnd(-1.5, 3.5) })),
    bookRaw: mkBookRaw(price),
    bookLive: false,
    liq: Array.from({ length: 8 }, mkLiq),
    liqLive: false,
    liqBase: rnd(180e6, 420e6),
    liqTotal: 0,
    whales: Array.from({ length: 18 }, (_, i) => mkWhale(Date.now() - i * rnd(4000, 30000))),
    whaleLive: false,
    funding: SYMS.map((s) => ({ sym: s + 'USDT', rate: rnd(-0.00012, 0.00045), next: Date.now() + rnd(0.3, 7) * 3600e3 })),
    fundingLive: false,
    ls: SYMS.map((s) => { const lo = Math.round(rnd(42, 64)); return { sym: s + 'USDT', long: lo, short: 100 - lo } }),
    lsLive: false,
    dom: { btc: 58.2, eth: 17.3, others: 24.5 },
    domLive: false,
    fearGreed: { v: 66, label: 'Greed' },
    fgLive: false,
    oiBtc: 84000,
    heatmap: mkHeatmap(),
    priceHist: Array.from({ length: 90 }, () => price * rnd(0.985, 1.015)),
    transfers: Array.from({ length: 14 }, mkTransfer),
    limitO: Array.from({ length: 14 }, mkLimitO).sort((a, b) => b.usd - a.usd),
    limitLive: false,
    holdings: mkHoldings(),
  }
}
