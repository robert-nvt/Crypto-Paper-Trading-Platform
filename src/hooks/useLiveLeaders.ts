import { useEffect, useState } from 'react'
import { LEADERS } from '../constants'
import { rnd } from '../utils'
import type { LeaderRow } from '../types'

const medals = ['🥇', '🥈', '🥉']

// Simulated trader stats that drift continuously so rankings reorder live.
// Kept at module level so the state survives tab switches.
let liveState = LEADERS.map((l) => ({ ...l }))

const format = (): LeaderRow[] =>
  [...liveState]
    .sort((a, b) => b.roi - a.roi)
    .map((l, i) => ({
      rank: i + 1,
      badge: i < 3 ? medals[i] : '#' + (i + 1),
      name: l.name,
      initials: l.name.slice(0, 2).toUpperCase(),
      roi: '+' + l.roi.toFixed(1) + '%',
      win: Math.round(l.win) + '%',
      trades: l.trades,
      rankCol: i === 0 ? '#ffd24a' : i === 1 ? '#c9d4e8' : i === 2 ? '#e0925a' : 'var(--dim)',
    }))

export default function useLiveLeaders(): LeaderRow[] {
  const [rows, setRows] = useState<LeaderRow[]>(format)
  useEffect(() => {
    const id = setInterval(() => {
      liveState = liveState.map((l) => ({
        ...l,
        roi: Math.max(5, l.roi + rnd(-1.4, 1.6)),
        win: Math.min(85, Math.max(50, l.win + rnd(-0.3, 0.3))),
        trades: l.trades + (Math.random() > 0.75 ? 1 : 0),
      }))
      setRows(format())
    }, 2500)
    return () => clearInterval(id)
  }, [])
  return rows
}
