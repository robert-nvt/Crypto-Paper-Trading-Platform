import { useUI } from '../App'
import { FAQ } from '../constants'

export default function About() {
  const { t, lang } = useUI()
  return (
    <div className="flex max-w-[820px] flex-col gap-5">
      <div>
        <h1 className="text-[clamp(24px,3vw,34px)] font-extrabold tracking-[-.02em]">ℹ️ {t.aboutTitle}</h1>
        <p className="mt-1.5 text-base leading-relaxed text-dim">{t.aboutSub}</p>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))' }}>
        {FAQ[lang].map((q) => (
          <div key={q.q} className="card rounded-[18px] p-[22px]">
            <div className="mb-2.5 flex items-center gap-2.5">
              <span className="text-xl">{q.icon}</span>
              <h3 className="text-[15px] font-bold">{q.q}</h3>
            </div>
            <p className="text-[13.5px] leading-relaxed text-dim">{q.a}</p>
          </div>
        ))}
      </div>
      <div className="border-t border-bd pt-4 text-xs text-faint">Built with React, TypeScript, and Tailwind CSS.</div>
    </div>
  )
}
