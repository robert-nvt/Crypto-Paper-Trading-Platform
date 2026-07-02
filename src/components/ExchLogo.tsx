import { memo, type CSSProperties } from 'react'

// Real brand logos bundled in public/logos/. Priority: local file → provided
// remote image (e.g. CoinGecko) → letter badge fallback.

const LOCAL = ['binance', 'bybit', 'okx', 'bitget', 'coinbase', 'kraken']

interface LogoProps { name: string; img?: string; size?: number }

function Letter({ s, ch }: { s: number; ch: string }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full border border-bd bg-surface2 font-sans font-extrabold leading-none text-dim"
      style={{ width: s, height: s, fontSize: s * 0.55 }}
    >{ch}</span>
  )
}

export const ExchLogo = memo(function ExchLogo({ name, img, size = 16 }: LogoProps) {
  const key = (name || '').toLowerCase().split(' ')[0]
  const src = LOCAL.includes(key) ? `/logos/${key}.png` : img
  if (src) {
    return (
      <img
        src={src} alt={name} width={size} height={size}
        className="block shrink-0 rounded-[28%] object-cover"
        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
      />
    )
  }
  return <Letter s={size} ch={(name || '?')[0].toUpperCase()} />
})

// Logo + name, inline
export const Exchange = memo(function Exchange({ name, img, size = 16, style }: LogoProps & { style?: CSSProperties }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5" style={style}>
      <ExchLogo name={name} img={img} size={size} />
      <span className="overflow-hidden text-ellipsis whitespace-nowrap">{name}</span>
    </span>
  )
})
