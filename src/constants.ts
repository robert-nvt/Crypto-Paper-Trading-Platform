export const SYMS = ['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'DOGE']
export const TICKER_SYMS = ['BTC', 'ETH', 'SOL', 'BNB', 'TRX', 'LINK', 'DOT', 'XRP']
export const EXCH = ['Binance', 'Bybit', 'OKX', 'Bitget']

export interface MenuItem { key: string; icon: string; isNew?: boolean }

export const MENU: MenuItem[] = [
  { key: 'dashboard', icon: '◈' }, { key: 'news', icon: '📰' }, { key: 'whales', icon: '🐳' },
  { key: 'analysis', icon: '📊' }, { key: 'paper', icon: '🎯' }, { key: 'volume', icon: '📈' },
  { key: 'spreads', icon: '🌐' }, { key: 'leaderboard', icon: '🏆' }, { key: 'ranking', icon: '⚡', isNew: true },
  { key: 'calculator', icon: '🧮' }, { key: 'payback', icon: '💸' }, { key: 'about', icon: 'ℹ️' },
]

export type NewsTag = 'bull' | 'bear' | 'neutral'
export interface NewsItem { tag: NewsTag; src: string; time: string; en: string; vi: string }

export const NEWS: NewsItem[] = [
  { tag: 'bull', src: 'CoinDesk', time: '12m', en: 'Bitcoin ETFs see record $1.2B daily inflow as institutions pile in', vi: 'ETF Bitcoin hút kỷ lục 1,2 tỷ USD/ngày khi tổ chức đổ vào' },
  { tag: 'neutral', src: 'Reuters', time: '34m', en: 'Fed holds rates steady, signals two cuts later this year', vi: 'Fed giữ nguyên lãi suất, phát tín hiệu hai lần cắt giảm cuối năm' },
  { tag: 'bear', src: 'The Block', time: '1h', en: 'Large whale moves 4,200 BTC to exchange, sparking sell-off fears', vi: 'Cá voi chuyển 4.200 BTC lên sàn, dấy lên lo ngại bán tháo' },
  { tag: 'bull', src: 'Cointelegraph', time: '2h', en: 'Ethereum staking ratio hits all-time high above 28%', vi: 'Tỷ lệ stake Ethereum lập đỉnh trên 28%' },
  { tag: 'neutral', src: 'Bloomberg', time: '3h', en: 'Stablecoin supply expands to $168B, signaling fresh liquidity', vi: 'Cung stablecoin tăng lên 168 tỷ USD, báo hiệu thanh khoản mới' },
  { tag: 'bull', src: 'Decrypt', time: '4h', en: 'Solana network fees surge as memecoin activity rebounds', vi: 'Phí mạng Solana tăng vọt khi hoạt động memecoin hồi phục' },
  { tag: 'bear', src: 'CryptoSlate', time: '6h', en: '$240M in longs liquidated as BTC rejects key resistance', vi: '240 triệu USD lệnh long bị thanh lý khi BTC từ chối kháng cự' },
  { tag: 'neutral', src: 'CoinGape', time: '8h', en: 'Open interest on perps climbs to 6-month high', vi: 'Open interest hợp đồng vĩnh cửu lên đỉnh 6 tháng' },
]

export const LEADERS = [
  { name: 'CryptoNinja', roi: 284.5, win: 78, trades: 412, pnl: 284500 }, { name: 'WhaleHunter', roi: 241.2, win: 71, trades: 356, pnl: 241200 },
  { name: 'MoonScalper', roi: 198.7, win: 69, trades: 520, pnl: 198700 }, { name: 'DeltaOne', roi: 176.3, win: 74, trades: 289, pnl: 176300 },
  { name: 'LiquidLion', roi: 152.8, win: 66, trades: 611, pnl: 152800 }, { name: 'ApexTrader', roi: 138.4, win: 70, trades: 198, pnl: 138400 },
  { name: 'NightOwl', roi: 121.9, win: 63, trades: 445, pnl: 121900 }, { name: 'GammaGod', roi: 109.5, win: 68, trades: 267, pnl: 109500 },
  { name: 'SatoshiJr', roi: 97.2, win: 61, trades: 333, pnl: 97200 }, { name: 'FibonacciFox', roi: 88.6, win: 64, trades: 412, pnl: 88600 },
]

export const VOL = [
  { name: 'Binance', vol: 28.4e9, share: 38, change: 6.2 }, { name: 'OKX', vol: 14.1e9, share: 19, change: -2.1 },
  { name: 'Bybit', vol: 11.8e9, share: 16, change: 4.8 }, { name: 'Bitget', vol: 8.6e9, share: 11, change: 9.3 },
  { name: 'Coinbase', vol: 6.2e9, share: 8, change: -1.4 }, { name: 'Kraken', vol: 3.9e9, share: 5, change: 2.0 },
]

export const PAYBACK = [
  { exch: 'Binance', rate: '30%', en: 'Lifetime futures fee rebate via official partner link.', vi: 'Hoàn phí futures trọn đời qua link đối tác chính thức.' },
  { exch: 'Bybit', rate: '40%', en: 'Highest rebate tier + bonus on first deposit.', vi: 'Bậc hoàn phí cao nhất + thưởng nạp lần đầu.' },
  { exch: 'OKX', rate: '35%', en: 'Spot & perp fee payback, paid weekly in USDT.', vi: 'Hoàn phí spot & perp, trả hàng tuần bằng USDT.' },
  { exch: 'Bitget', rate: '50%', en: 'Top rebate for copy-trading and futures.', vi: 'Hoàn phí cao nhất cho copy-trading và futures.' },
]

export const FAQ = {
  en: [
    { icon: '❓', q: 'What is Sonar?', a: 'A free real-time crypto paper-trading and perp simulation platform to practice leverage trading and monitor global market indicators without risking capital.' },
    { icon: '🔥', q: 'How does the Liquidation Heatmap work?', a: 'It tracks price points where large leveraged positions are likely to be liquidated — high-liquidity zones that often act as strong support and resistance.' },
    { icon: '🐳', q: 'What are Whale Alerts?', a: 'Large transaction flows across spot and futures of top exchanges. Institutional orders can drive short-term volatility and hint at market direction.' },
    { icon: '🎯', q: 'Is Paper Trading free?', a: 'Yes — 100% free, no signup. You get $100,000 simulated USDT, leverage up to 125x, and a realistic slippage engine on live pricing.' },
  ],
  vi: [
    { icon: '❓', q: 'Sonar là gì?', a: 'Nền tảng giao dịch thử và mô phỏng phái sinh crypto thời gian thực miễn phí, giúp luyện đòn bẩy và theo dõi chỉ báo thị trường mà không cần vốn thật.' },
    { icon: '🔥', q: 'Bản đồ nhiệt thanh lý hoạt động ra sao?', a: 'Theo dõi các mức giá nơi vị thế đòn bẩy lớn dễ bị thanh lý — vùng thanh khoản cao thường đóng vai trò hỗ trợ/kháng cự mạnh.' },
    { icon: '🐳', q: 'Cảnh báo cá voi là gì?', a: 'Dòng giao dịch lớn trên spot và futures của các sàn lớn. Lệnh tổ chức có thể tạo biến động ngắn hạn và gợi ý hướng đi thị trường.' },
    { icon: '🎯', q: 'Giao dịch thử có miễn phí?', a: 'Có — 100% miễn phí, không cần đăng ký. Bạn nhận 100.000 USDT mô phỏng, đòn bẩy tới 125x và bộ mô phỏng trượt giá thực tế.' },
  ],
}
