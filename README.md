# Crypto-Paper-Trading-Platform

**Sonar** — real-time crypto market intelligence. Built with React, TypeScript, and Tailwind CSS (Vite), ported from `design/Sonar-standalone.html` with live market data.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build in dist/
npm run typecheck  # tsc --noEmit
```

## Real-time data sources (no API keys)

| Data | Source | Transport |
|---|---|---|
| BTC price, 24h stats, ticker strip | Binance spot `@ticker` streams | WebSocket |
| Order book (BTCUSDT) | Binance `@depth@100ms` + REST snapshot sync | WebSocket |
| Liquidation feed | Binance futures `!forceOrder@arr` | WebSocket |
| Whale trades (≥ $30K) | Binance futures `@aggTrade` (6 symbols) | WebSocket |
| Funding rates + countdown | Binance `premiumIndex` | REST, 60s |
| Long/Short ratio | Binance `globalLongShortAccountRatio` | REST, 2m |
| Open interest | Binance `openInterest` | REST, 45s |
| BTC dominance | CoinGecko `/global` | REST, 5m |
| Fear & Greed | alternative.me | REST, 5m |
| News | Blockchair news API | REST, 90s |
| Exchange volume | CoinGecko `/exchanges` | REST, 2m |
| Cross-exchange spreads | Coinbase / Kraken / Bybit / OKX public APIs | REST, 8s |
| RSI / MACD / trend / S-R levels | Binance 1h klines, computed client-side | REST, 60s |
| Chart | TradingView advanced chart embed | widget |

Every feed has a simulated fallback that keeps the UI animating if the network
is unavailable; live data takes over automatically as soon as it arrives.

Paper-trading balance and position persist in `localStorage`.
