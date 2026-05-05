export interface StockHistory {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  adjClose?: number;
  volume: number;
}

export interface StockData {
  symbol: string;
  companyName: string;
  history: StockHistory[];
  currentPrice: number;
  change: number;
  changePercent: number;
  currency: string;
}

export interface BacktestResult {
  finalValue: number;
  pnl: number;
  pnlPercent: number;
  trades: number;
  stats: {
    sharpe: number;
    maxDrawdown: number;
  };
}
