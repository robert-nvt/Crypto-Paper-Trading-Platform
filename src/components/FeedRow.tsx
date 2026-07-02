import { memo } from 'react'
import { fUSD, sideTag } from '../utils'
import { Exchange } from './ExchLogo'
import type { FeedItem } from '../types'

// Compact liquidation / whale feed row used on the dashboard.
const FeedRow = memo(function FeedRow({ item }: { item: FeedItem }) {
  const tag = sideTag(item.side)
  return (
    <div className="flash-in flex items-center gap-2.5 rounded-xl border px-[11px] py-[9px]" style={{ borderColor: tag.brd, background: tag.bg }}>
      <span className="rounded-md px-[7px] py-[3px] text-[11px] font-bold uppercase tracking-[.04em]" style={{ background: tag.tagBg, color: tag.tagCol }}>{item.side}</span>
      <span className="flex-1 font-mono text-[13px] font-semibold">{item.sym}</span>
      <Exchange name={item.exch} size={14} style={{ fontSize: 12, color: 'var(--dim)', fontFamily: "'JetBrains Mono',monospace" }} />
      <span className="min-w-[54px] text-right font-mono text-[13px] font-bold" style={{ color: tag.tagCol }}>{fUSD(item.usd)}</span>
    </div>
  )
})

export default FeedRow
