export const dashboardStats = [
  {
    title: "Total Trades",
    value: "128",
    change: "83 wins · 45 losses",
    trend: "neutral",
    icon: "trades",
  },
  {
    title: "Win Rate",
    value: "64.8%",
    change: "83 successful trades",
    trend: "up",
    icon: "win",
  },
  {
    title: "Net Profit",
    value: "$1,250.00",
    change: "Illustrative account growth",
    trend: "up",
    icon: "profit",
  },
  {
    title: "Average R:R",
    value: "1:2.4",
    change: "Average risk-to-reward",
    trend: "up",
    icon: "ratio",
  },
];

export const equityData = [
  { date: "Dec 01", balance: 10000 },
  { date: "Dec 03", balance: 10120 },
  { date: "Dec 05", balance: 10080 },
  { date: "Dec 07", balance: 10300 },
  { date: "Dec 09", balance: 10250 },
  { date: "Dec 11", balance: 10500 },
  { date: "Dec 13", balance: 10450 },
  { date: "Dec 15", balance: 10720 },
  { date: "Dec 17", balance: 10650 },
  { date: "Dec 19", balance: 10900 },
  { date: "Dec 21", balance: 11150 },
  { date: "Dec 23", balance: 11250 },
];

export const recentTrades = [
  {
    id: 1,
    pair: "EUR/USD",
    direction: "BUY",
    date: "Dec 09, 2026",
    entry: "1.16520",
    exit: "1.16840",
    profitLoss: 320,
    result: "Win",
  },
  {
    id: 2,
    pair: "GBP/USD",
    direction: "SELL",
    date: "Dec 08, 2026",
    entry: "1.33850",
    exit: "1.34100",
    profitLoss: -250,
    result: "Loss",
  },
  {
    id: 3,
    pair: "USD/JPY",
    direction: "BUY",
    date: "Dec 07, 2026",
    entry: "155.200",
    exit: "155.650",
    profitLoss: 450,
    result: "Win",
  },
  {
    id: 4,
    pair: "AUD/USD",
    direction: "SELL",
    date: "Dec 06, 2026",
    entry: "0.66200",
    exit: "0.65950",
    profitLoss: 250,
    result: "Win",
  },
  {
    id: 5,
    pair: "EUR/GBP",
    direction: "BUY",
    date: "Dec 05, 2026",
    entry: "0.86200",
    exit: "0.86050",
    profitLoss: -150,
    result: "Loss",
  },
];

export const performanceData = [
  { name: "Winning trades", value: 83, percentage: 64.8 },
  { name: "Losing trades", value: 45, percentage: 35.2 },
];