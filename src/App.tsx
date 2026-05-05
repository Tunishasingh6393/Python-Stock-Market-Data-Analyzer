import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  PieChart, 
  BrainCircuit, 
  History, 
  AlertCircle,
  RefreshCw,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StockChart } from './components/StockChart';
import { StockData, BacktestResult } from './types';
import { cn, formatCurrency, formatNumber } from './lib/utils';

export default function App() {
  const [symbol, setSymbol] = useState('AAPL');
  const [searchSymbol, setSearchSymbol] = useState('');
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backtestResult, setBacktestResult] = useState<BacktestResult | null>(null);
  const [backtesting, setBacktesting] = useState(false);
  const [insights, setInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>(['AAPL', 'MSFT', 'GOOGL', 'TSLA', 'NVDA']);

  const fetchStockData = useCallback(async (ticker: string) => {
    setLoading(true);
    setError(null);
    setBacktestResult(null);
    setInsights(null);
    try {
      const response = await fetch(`/api/stock/${ticker}`);
      if (!response.ok) throw new Error('Stock not found or API error');
      const data = await response.json();
      setStockData(data);
      setSymbol(ticker);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStockData(symbol);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchSymbol) {
      fetchStockData(searchSymbol.toUpperCase());
      setSearchSymbol('');
    }
  };

  const runBacktest = async () => {
    if (!stockData) return;
    setBacktesting(true);
    try {
      const response = await fetch('/api/backtest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history: stockData.history }),
      });
      const result = await response.json();
      setBacktestResult(result);
    } catch (err) {
      console.error('Backtest failed');
    } finally {
      setBacktesting(false);
    }
  };

  const generateInsights = async () => {
    if (!stockData) return;
    setLoadingInsights(true);
    try {
      // Send last 30 days summary
      const last30Days = stockData.history.slice(-30);
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          symbol: stockData.symbol,
          data: last30Days.map(d => ({ date: d.date, close: d.close }))
        }),
      });
      const result = await response.json();
      setInsights(result.insights);
    } catch (err) {
      console.error('Insights generation failed');
    } finally {
      setLoadingInsights(false);
    }
  };

  const addToWatchlist = () => {
    if (stockData && !watchlist.includes(stockData.symbol)) {
      setWatchlist([...watchlist, stockData.symbol]);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1117] text-gray-100 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header & Search */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 rounded-xl shadow-lg shadow-blue-900/20">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">MarketAnalyzer</h1>
              <p className="text-gray-400 text-sm">Professional Analysis Suite</p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input 
              type="text"
              placeholder="Search ticker (e.g. AAPL, BTC-USD)"
              className="w-full bg-[#1c1f26] border border-gray-800 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono"
              value={searchSymbol}
              onChange={(e) => setSearchSymbol(e.target.value)}
            />
          </form>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Main Content Area */}
          <main className="lg:col-span-3 space-y-8">
            
            {loading ? (
              <div className="h-96 flex items-center justify-center bg-[#1c1f26] rounded-3xl animate-pulse">
                <RefreshCw className="w-10 h-10 text-blue-500 animate-spin" />
              </div>
            ) : stockData ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {/* Stock Stats Bar */}
                <div className="bg-[#1c1f26] rounded-3xl p-6 border border-gray-800 shadow-xl overflow-hidden relative">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-4xl font-bold font-mono">{stockData.symbol}</h2>
                        <span className="text-gray-500 font-medium px-2 py-1 bg-gray-800/50 rounded-lg text-xs leading-none">
                          {stockData.companyName}
                        </span>
                      </div>
                      <p className="text-gray-400 mt-1">{stockData.currency} Market Price</p>
                    </div>
                    
                    <div className="flex items-center gap-8">
                      <div className="text-right">
                        <div className="text-4xl font-bold font-mono">
                          {formatCurrency(stockData.currentPrice, stockData.currency)}
                        </div>
                        <div className={cn(
                          "flex items-center justify-end gap-1 font-medium",
                          stockData.change >= 0 ? "text-emerald-400" : "text-rose-400"
                        )}>
                          {stockData.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                          {formatNumber(stockData.change)} ({formatNumber(stockData.changePercent)}%)
                        </div>
                      </div>
                      <button 
                        onClick={addToWatchlist}
                        className="p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
                      >
                        <Plus className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Chart Section */}
                <div className="bg-[#1c1f26] rounded-3xl p-8 border border-gray-800 shadow-xl">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      <History className="w-5 h-5 text-blue-400" />
                      Price History (1 Year)
                    </h3>
                  </div>
                  <StockChart data={stockData.history} />
                </div>

                {/* Action Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Backtesting Module */}
                  <div className="bg-[#1c1f26] rounded-3xl p-8 border border-gray-800 shadow-xl flex flex-col h-full">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-semibold flex items-center gap-2">
                          <PieChart className="w-5 h-5 text-amber-400" />
                          Strategy Backtest
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">SMA 20/50 Golden Cross</p>
                      </div>
                      <button 
                        onClick={runBacktest}
                        disabled={backtesting}
                        className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-700 text-gray-900 font-bold rounded-xl transition-all shadow-lg shadow-amber-900/10 active:scale-95"
                      >
                        {backtesting ? 'Crunching...' : 'Run Test'}
                      </button>
                    </div>

                    <div className="flex-grow">
                      <AnimatePresence mode="wait">
                        {backtestResult ? (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="space-y-6"
                          >
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-4 bg-gray-800/40 rounded-2xl border border-gray-800">
                                <p className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">Final Portfolio</p>
                                <p className="text-2xl font-bold font-mono text-emerald-400">${formatNumber(backtestResult.finalValue)}</p>
                              </div>
                              <div className="p-4 bg-gray-800/40 rounded-2xl border border-gray-800">
                                <p className="text-gray-500 text-xs uppercase font-bold tracking-wider mb-1">Total Return</p>
                                <p className={cn(
                                  "text-2xl font-bold font-mono",
                                  backtestResult.pnl >= 0 ? "text-emerald-400" : "text-rose-400"
                                )}>
                                  {backtestResult.pnlPercent.toFixed(2)}%
                                </p>
                              </div>
                            </div>
                            <div className="flex justify-between text-sm text-gray-400 border-t border-gray-800 pt-4">
                              <span>Total Trades: <span className="text-white font-mono">{backtestResult.trades}</span></span>
                              <span>Sharpe Ratio: <span className="text-white font-mono">{backtestResult.stats.sharpe}</span></span>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="h-40 flex items-center justify-center border-2 border-dashed border-gray-800 rounded-2xl">
                            <p className="text-gray-600 text-sm italic">Click 'Run Test' to see simulation results</p>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* AI Insights Module */}
                  <div className="bg-[#1c1f26] rounded-3xl p-8 border border-gray-800 shadow-xl flex flex-col h-full">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-semibold flex items-center gap-2">
                          <BrainCircuit className="w-5 h-5 text-purple-400" />
                          AI Market Insights
                        </h3>
                        <p className="text-gray-400 text-sm mt-1">Powered by Gemini AI</p>
                      </div>
                      <button 
                        onClick={generateInsights}
                        disabled={loadingInsights}
                        className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-900/20 active:scale-95"
                      >
                        {loadingInsights ? 'Analyzing...' : 'Get Analysis'}
                      </button>
                    </div>

                    <div className="flex-grow">
                      <AnimatePresence mode="wait">
                        {insights ? (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-gray-300 text-sm leading-relaxed bg-gray-800/40 p-5 rounded-2xl border border-gray-800 max-h-48 overflow-y-auto"
                          >
                            {insights}
                          </motion.div>
                        ) : (
                          <div className="h-40 flex items-center justify-center border-2 border-dashed border-gray-800 rounded-2xl">
                            <p className="text-gray-600 text-sm italic">Request AI-powered analysis for current stock</p>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                </div>
              </motion.div>
            ) : error ? (
              <div className="bg-rose-900/20 border border-rose-500/50 rounded-3xl p-12 text-center space-y-4">
                <AlertCircle className="w-16 h-16 text-rose-500 mx-auto" />
                <h3 className="text-2xl font-bold text-rose-400">Search Error</h3>
                <p className="text-rose-200/60 max-w-md mx-auto">{error}</p>
                <button 
                  onClick={() => fetchStockData('AAPL')}
                  className="px-8 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-2xl transition-all"
                >
                  Try Again
                </button>
              </div>
            ) : null}

          </main>

          {/* Sidebar / Watchlist */}
          <aside className="space-y-8">
            <div className="bg-[#1c1f26] rounded-3xl p-6 border border-gray-800 shadow-xl">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-500" />
                Watchlist
              </h3>
              <div className="space-y-3">
                {watchlist.map(item => (
                  <button 
                    key={item}
                    onClick={() => fetchStockData(item)}
                    className={cn(
                      "w-full flex justify-between items-center p-4 rounded-2xl transition-all border border-transparent",
                      symbol === item 
                        ? "bg-blue-600/10 border-blue-500/50 text-blue-400" 
                        : "bg-gray-800/50 hover:bg-gray-800 text-gray-400"
                    )}
                  >
                    <span className="font-bold font-mono tracking-wider">{item}</span>
                    <TrendingUp className="w-4 h-4 opacity-50" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-4 -mt-4 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-500" />
              <h3 className="text-xl font-bold mb-4 relative z-10">Premium Features</h3>
              <ul className="space-y-3 relative z-10 text-blue-100 text-sm">
                <li className="flex items-center gap-2">• Volatility Scanning</li>
                <li className="flex items-center gap-2">• Custom Indicator Coding</li>
                <li className="flex items-center gap-2">• Export Reports to PDF</li>
              </ul>
              <button className="w-full mt-8 py-3 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-colors shadow-lg active:scale-95">
                Join Pro Waitlist
              </button>
            </div>
          </aside>

        </div>
      </div>

      <footer className="max-w-7xl mx-auto mt-16 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm pb-8">
        <p>© 2026 MarketAnalyzer Pro. Educational purposes only. Not financial advice.</p>
      </footer>
    </div>
  );
}
