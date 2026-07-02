import { useUI } from '../App'
import { PAYBACK } from '../constants'
import { Exchange } from '../components/ExchLogo'

export default function Payback() {
  const { t, lang } = useUI()
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">💸 {t.paybackTitle}</h1>
        <p className="mt-1.5 max-w-[60ch] text-[15px] text-dim">{t.paybackSub}</p>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
        {PAYBACK.map((p) => (
          <div key={p.exch} className="card relative flex flex-col gap-3.5 overflow-hidden rounded-[20px] p-6">
            <div className="flex items-center justify-between">
              <Exchange name={p.exch} size={26} style={{ fontSize: 18, fontWeight: 800, gap: 9 }} />
              <span className="bg-clip-text font-mono text-[26px] font-extrabold text-transparent" style={{ backgroundImage: 'linear-gradient(135deg,var(--accent),var(--accent2))' }}>{p.rate}</span>
            </div>
            <p className="flex-1 text-[13.5px] leading-normal text-dim">{lang === 'vi' ? p.vi : p.en}</p>
            <button className="cursor-pointer rounded-xl border-none p-3 text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg,var(--accent),var(--accent3))', boxShadow: '0 10px 24px -8px var(--glow)' }}>{t.apply} →</button>
          </div>
        ))}
      </div>
      <div className="border-t border-bd pt-4 text-xs leading-relaxed text-faint">{t.disclaimer}</div>
    </div>
  )
}
