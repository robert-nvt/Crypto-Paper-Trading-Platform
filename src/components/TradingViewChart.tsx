import { memo, useEffect, useRef } from 'react'

// Official TradingView advanced chart embed, re-created when the theme flips.
const TradingViewChart = memo(function TradingViewChart({ theme }: { theme: 'dark' | 'light' }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.innerHTML = ''
    const wrap = document.createElement('div')
    wrap.className = 'tradingview-widget-container'
    wrap.style.cssText = 'height:100%;width:100%;'
    const inner = document.createElement('div')
    inner.className = 'tradingview-widget-container__widget'
    inner.style.cssText = 'height:100%;width:100%;'
    wrap.appendChild(inner)
    const sc = document.createElement('script')
    sc.type = 'text/javascript'
    sc.async = true
    sc.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js'
    sc.innerHTML = JSON.stringify({
      autosize: true, symbol: 'BINANCE:BTCUSDT', interval: '60', timezone: 'Etc/UTC',
      theme, style: '1', locale: 'en', allow_symbol_change: false, hide_side_toolbar: true,
      save_image: false,
      backgroundColor: theme === 'light' ? 'rgba(255,255,255,0)' : 'rgba(7,20,16,0)',
      gridColor: 'rgba(130,175,165,0.08)', support_host: 'https://www.tradingview.com',
    })
    wrap.appendChild(sc)
    el.appendChild(wrap)
    return () => { el.innerHTML = '' }
  }, [theme])
  return <div ref={ref} className="w-full flex-1" style={{ minHeight: 460 }} />
})

export default TradingViewChart
