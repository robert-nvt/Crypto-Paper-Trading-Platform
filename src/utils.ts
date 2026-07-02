import type { FeedSide } from './types'

export const rnd = (a: number, b: number): number => a + Math.random() * (b - a)
export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)]

export const fUSD = (n: number): string => {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B'
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M'
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K'
  return '$' + Math.round(n)
}

export const fPrice = (n: number): string => {
  if (n >= 100) return '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })
  if (n >= 1) return '$' + n.toFixed(2)
  return '$' + n.toFixed(4)
}

export const fNum = (n: number): string => {
  if (n >= 100) return Math.round(n).toLocaleString()
  if (n >= 1) return n.toFixed(2)
  return n.toFixed(4)
}

export const fCountdown = (s: number): string => {
  s = Math.max(0, Math.floor(s))
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60
  return (h ? h + 'h ' : '') + String(m).padStart(2, '0') + 'm ' + String(ss).padStart(2, '0') + 's'
}

export const ago = (ts: number): string => {
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return s + 's'
  if (s < 3600) return Math.floor(s / 60) + 'm'
  return Math.floor(s / 3600) + 'h'
}

export interface SideTagStyle { tagBg: string; tagCol: string; bg: string; brd: string }
const GREEN: SideTagStyle = { tagBg: 'rgba(26,217,154,.16)', tagCol: 'var(--up)', bg: 'color-mix(in srgb,var(--up) 7%,transparent)', brd: 'rgba(26,217,154,.18)' }
const RED: SideTagStyle = { tagBg: 'rgba(255,91,120,.16)', tagCol: 'var(--down)', bg: 'color-mix(in srgb,var(--down) 7%,transparent)', brd: 'rgba(255,91,120,.18)' }
export const sideTag = (side: FeedSide): SideTagStyle => (side === 'buy' || side === 'long' ? GREEN : RED)
