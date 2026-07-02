import { useEffect, useState } from 'react'
import { useUI } from '../App'
import { NEWS, type NewsTag } from '../constants'
import { ago } from '../utils'

const TAG: Record<NewsTag, { c: string; b: string; en: string; vi: string }> = {
  bull: { c: 'var(--up)', b: 'rgba(26,217,154,.16)', en: 'Bullish', vi: 'Tăng' },
  bear: { c: 'var(--down)', b: 'rgba(255,91,120,.16)', en: 'Bearish', vi: 'Giảm' },
  neutral: { c: 'var(--accent)', b: 'rgba(45,155,255,.16)', en: 'Neutral', vi: 'Trung lập' },
}

const guessTag = (title: string): NewsTag => {
  if (/surge|rally|record|all-time|inflow|bull|gain|soar|jump|breakout|approv|adopt|high/i.test(title)) return 'bull'
  if (/drop|fall|crash|liquidat|bear|sell-off|plunge|down|fear|hack|exploit|lawsuit|ban|warn/i.test(title)) return 'bear'
  return 'neutral'
}

interface LiveNews { id: string; src: string; title: string; url: string | null; ts: number | null; time?: string; tag: NewsTag }

// Module-level cache so headlines persist across tab switches.
let newsCache: LiveNews[] | null = null

export default function News() {
  const { t, lang } = useUI()
  const [items, setItems] = useState<LiveNews[] | null>(newsCache)

  useEffect(() => {
    let dead = false
    const load = () =>
      fetch('https://api.blockchair.com/news?q=language(en)&limit=12')
        .then((r) => r.json())
        .then((j) => {
          if (dead || !Array.isArray(j.data) || !j.data.length) return
          newsCache = j.data.slice(0, 12).map((n: { hash?: string; link: string; source: string; title: string; time: string }) => ({
            id: n.hash || n.link, src: n.source,
            title: n.title, url: n.link,
            ts: Date.parse(n.time.replace(' ', 'T') + 'Z') || Date.now(),
            tag: guessTag(n.title),
          }))
          setItems(newsCache)
        })
        .catch(() => { /* noop */ })
    load()
    const id = setInterval(load, 90000)
    const tick = setInterval(() => setItems((x) => (x ? [...x] : x)), 30000)
    return () => { dead = true; clearInterval(id); clearInterval(tick) }
  }, [])

  const live = !!items
  const rows: LiveNews[] = items || NEWS.map((n) => ({ id: n.en, src: n.src, title: lang === 'vi' ? n.vi : n.en, url: null, ts: null, time: n.time, tag: n.tag }))

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">📰 {t.newsTitle}</h1>
        <p className="mt-1.5 text-[15px] text-dim">
          {t.newsSub}{live && <span className="font-semibold text-accent"> · ● live</span>}
        </p>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
        {rows.map((n) => {
          const tag = TAG[n.tag]
          return (
            <div key={n.id} className="card hover-lift flash-in flex cursor-pointer flex-col gap-3 rounded-[18px] p-5" onClick={() => n.url && window.open(n.url, '_blank', 'noopener')}>
              <div className="flex items-center gap-[9px]">
                <span className="rounded-[7px] px-[9px] py-1 text-[11px] font-bold uppercase tracking-[.04em]" style={{ background: tag.b, color: tag.c }}>{tag[lang]}</span>
                <span className="text-xs font-semibold text-dim">{n.src}</span>
                <span className="ml-auto text-xs text-faint">{n.ts ? ago(n.ts) : n.time}</span>
              </div>
              <h3 className="text-base font-bold leading-[1.35]" style={{ textWrap: 'pretty' }}>{n.title}</h3>
              <span className="mt-auto text-[13px] font-semibold text-accent">{t.readMore} →</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
