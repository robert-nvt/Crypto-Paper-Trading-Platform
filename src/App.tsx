import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { T, type Lang } from './i18n'
import { MENU } from './constants'
import { MarketProvider } from './market/MarketProvider'
import type { PaperState } from './types'
import Dashboard from './pages/Dashboard'
import News from './pages/News'
import Whales from './pages/Whales'
import Analysis from './pages/Analysis'
import Paper from './pages/Paper'
import Volume from './pages/Volume'
import Spreads from './pages/Spreads'
import Leaderboard from './pages/Leaderboard'
import Ranking from './pages/Ranking'
import Calculator from './pages/Calculator'
import Payback from './pages/Payback'
import About from './pages/About'

export type Theme = 'dark' | 'light'

export interface UIState {
  t: Record<string, string>
  lang: Lang
  theme: Theme
  page: string
  setPage: (p: string) => void
  toggleLang: () => void
  toggleTheme: () => void
  paper: PaperState
  setPaper: Dispatch<SetStateAction<PaperState>>
}

const UICtx = createContext<UIState | null>(null)
export const useUI = (): UIState => {
  const ctx = useContext(UICtx)
  if (!ctx) throw new Error('useUI must be used within App')
  return ctx
}

const PAGES: Record<string, () => JSX.Element> = {
  dashboard: Dashboard, news: News, whales: Whales, analysis: Analysis, paper: Paper,
  volume: Volume, spreads: Spreads, leaderboard: Leaderboard, ranking: Ranking,
  calculator: Calculator, payback: Payback, about: About,
}

const PAPER_KEY = 'sonar_paper_v1'
const loadPaper = (): PaperState => {
  try {
    const j = JSON.parse(localStorage.getItem(PAPER_KEY) || 'null')
    if (j && typeof j.bal === 'number') return j
  } catch { /* noop */ }
  return { bal: 100000, pos: null }
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [lang, setLang] = useState<Lang>('en')
  const [theme, setTheme] = useState<Theme>('dark')
  const [paper, setPaper] = useState<PaperState>(loadPaper)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => { try { localStorage.setItem(PAPER_KEY, JSON.stringify(paper)) } catch { /* noop */ } }, [paper])

  const t = T[lang]
  const ui = useMemo<UIState>(() => ({
    t, lang, theme, page, setPage,
    toggleLang: () => setLang((l) => (l === 'en' ? 'vi' : 'en')),
    toggleTheme: () => setTheme((th) => (th === 'dark' ? 'light' : 'dark')),
    paper, setPaper,
  }), [t, lang, theme, page, paper])

  const Page = PAGES[page] || Dashboard

  return (
    <UICtx.Provider value={ui}>
      <MarketProvider>
        {/* overflow-x-hidden lives on <body> — putting it here would break position:sticky of the header/sidebar */}
        <div className="relative min-h-screen text-tx" style={{ background: 'linear-gradient(180deg,var(--bg),var(--bg2))' }}>
          <Aurora />
          <Header />
          <div data-role="shell" className="relative z-10 grid items-start" style={{ gridTemplateColumns: '248px 1fr' }}>
            <Sidebar />
            <main className="flex min-w-0 flex-col gap-[22px] p-[clamp(18px,3vw,34px)]">
              <div key={page} className="page-in">
                <Page />
              </div>
            </main>
          </div>
        </div>
      </MarketProvider>
    </UICtx.Provider>
  )
}

function Aurora() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed z-0 h-[90vh] blur-[60px]" style={{ inset: '-20% -10% auto -10%' }}>
      <div className="absolute left-[8%] top-0 h-[46vw] w-[46vw] rounded-full" style={{ background: 'radial-gradient(circle,var(--aur1),transparent 65%)', animation: 'auroraDrift 18s ease-in-out infinite' }} />
      <div className="absolute right-[6%] top-[-6%] h-[42vw] w-[42vw] rounded-full" style={{ background: 'radial-gradient(circle,var(--aur2),transparent 65%)', animation: 'auroraDrift2 22s ease-in-out infinite' }} />
      <div className="absolute left-[42%] top-[18%] h-[34vw] w-[34vw] rounded-full" style={{ background: 'radial-gradient(circle,var(--aur3),transparent 60%)', animation: 'auroraDrift 26s ease-in-out infinite' }} />
    </div>
  )
}

function SonarLogo() {
  return (
    <div className="relative grid h-[38px] w-[38px] place-items-center overflow-hidden rounded-full border border-bd2" style={{ background: 'radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 72%)', boxShadow: '0 6px 18px -5px var(--glow)' }}>
      <div className="absolute h-[62%] w-[62%] rounded-full border" style={{ borderColor: 'color-mix(in srgb,var(--accent) 45%,transparent)' }} />
      <div className="absolute h-[32%] w-[32%] rounded-full border" style={{ borderColor: 'color-mix(in srgb,var(--accent) 60%,transparent)' }} />
      <div className="absolute inset-0" style={{ background: 'conic-gradient(from 0deg,transparent 0deg,color-mix(in srgb,var(--accent) 55%,transparent) 55deg,transparent 90deg)', animation: 'sweep 3s linear infinite' }} />
      <div className="h-[5px] w-[5px] rounded-full bg-accent" style={{ boxShadow: '0 0 9px var(--accent)' }} />
    </div>
  )
}

function Header() {
  const { t, lang, theme, page, setPage, toggleLang, toggleTheme } = useUI()
  return (
    <header className="sticky top-0 z-30 flex items-center gap-[18px] border-b border-bd bg-surface px-[clamp(16px,3vw,30px)] py-3.5 backdrop-blur-[22px] backdrop-saturate-[140%]">
      <div className="flex cursor-pointer items-center gap-3" onClick={() => setPage('dashboard')}>
        <SonarLogo />
        <span className="text-[19px] font-extrabold tracking-[.16em]">SO<span className="text-accent">N</span>AR</span>
      </div>
      <div data-role="mobnav" className="no-scrollbar hidden flex-1 items-center gap-2 overflow-x-auto p-0.5">
        {MENU.map((m) => {
          const active = m.key === page
          return (
            <button
              key={m.key} onClick={() => setPage(m.key)}
              className={'shrink-0 cursor-pointer whitespace-nowrap rounded-[10px] border px-3 py-[7px] text-[12.5px] font-semibold ' + (active ? 'border-accent bg-accent text-white' : 'border-bd bg-surface2 text-tx')}
            >{t[m.key]}</button>
          )
        })}
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-[7px] rounded-full border border-bd bg-surface2 px-3 py-1.5 text-[12.5px] text-dim">
        <span className="h-2 w-2 rounded-full bg-up" style={{ animation: 'pulseDot 1.8s ease-in-out infinite' }} />
        {t.live}
      </div>
      <button onClick={toggleLang} className="cursor-pointer rounded-[11px] border border-bd bg-surface2 px-3 py-2 font-mono text-xs font-bold tracking-[.04em] text-tx">
        {lang === 'en' ? 'EN' : 'VI'}
      </button>
      <button onClick={toggleTheme} className="grid h-[38px] w-[38px] cursor-pointer place-items-center rounded-[11px] border border-bd bg-surface2 text-base text-tx">
        {theme === 'dark' ? '☀' : '☾'}
      </button>
    </header>
  )
}

function Sidebar() {
  const { t, page, setPage } = useUI()
  return (
    <aside data-role="sidebar" className="sticky top-[67px] flex h-[calc(100vh-67px)] flex-col gap-1 overflow-y-auto border-r border-bd px-3.5 py-5">
      <div className="px-3 pb-2.5 pt-1.5 text-[11px] font-bold uppercase tracking-[.14em] text-faint">{t.discover}</div>
      {MENU.map((m) => {
        const active = m.key === page
        return (
          <button
            key={m.key} onClick={() => setPage(m.key)}
            className={'flex w-full cursor-pointer items-center gap-3 rounded-xl border px-[13px] py-[11px] text-left text-sm font-semibold transition-all ' + (active ? 'border-bd2 bg-surface2 text-accent' : 'border-transparent text-dim')}
          >
            <span className="w-5 text-center text-base">{m.icon}</span>
            <span className="flex-1">{t[m.key]}</span>
            {m.isNew && <span className="rounded-md bg-accent px-1.5 py-0.5 text-[9px] font-extrabold tracking-[.06em] text-[#04130d]">NEW</span>}
          </button>
        )
      })}
      <div className="mt-auto px-3 pb-1 pt-3.5 text-[11px] leading-normal text-faint">
        © 2026 Sonar<br />{t.disclaimer}
      </div>
    </aside>
  )
}
