export type FeedSide = 'buy' | 'sell' | 'long' | 'short'

export interface Ticker { s: string; p: number; ch: number }
export interface Stats { high: number; low: number; vol: number; chg: number }

export interface FeedItem {
  id: string | number
  exch: string
  sym: string
  side: FeedSide
  price: number
  usd: number
  ts: number
}

export interface FundingRow { sym: string; rate: number; next: number }
export interface LSRow { sym: string; long: number; short: number }
export interface HeatCell { longH: string; shortH: string; longO: string; shortO: string }

export type BookLevel = [number, number]
export interface BookRaw { asks: BookLevel[]; bids: BookLevel[] }

export type TransferKind = 'deposit' | 'withdraw' | 'transfer'
export interface Transfer {
  id: number; coin: string; kind: TransferKind
  amt: number; usd: number; from: string; to: string; ts: number
}

export interface LimitOrder {
  id: number | string; coin: string; side: 'bid' | 'ask'
  price: number; size: number; usd: number; ex: string; dist: number
}

export interface Holding { exch: string; btc: number; eth: number; usd: number; change: number }
export interface Dominance { btc: number; eth: number; others: number }
export interface FearGreed { v: number; label: string }

export interface Snapshot {
  price: number
  liveOn: boolean
  stats: Stats
  tickers: Ticker[]
  bookRaw: BookRaw
  bookLive: boolean
  liq: FeedItem[]
  liqLive: boolean
  liqBase: number
  liqTotal: number
  whales: FeedItem[]
  whaleLive: boolean
  funding: FundingRow[]
  fundingLive: boolean
  ls: LSRow[]
  lsLive: boolean
  dom: Dominance
  domLive: boolean
  fearGreed: FearGreed
  fgLive: boolean
  oiBtc: number
  heatmap: HeatCell[]
  priceHist: number[]
  transfers: Transfer[]
  limitO: LimitOrder[]
  limitLive: boolean
  holdings: Holding[]
}

export interface PaperPos { side: 'long' | 'short'; entry: number; lev: number; size: number }
export interface PaperState { bal: number; pos: PaperPos | null }

export interface Kline { t: number; o: number; h: number; l: number; c: number; v: number }

export interface LeaderRow {
  rank: number; badge: string; name: string; initials: string
  roi: string; win: string; trades: number; rankCol: string
}
