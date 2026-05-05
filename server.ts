import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import yahooFinance from "yahoo-finance2";
// yahoo-finance2 v3+ requires instantiation for some methods or different import
// However, the error message suggests calling new YahooFinance()
// Let's try to get the class from the import
const YahooFinanceClass = (yahooFinance as any).YahooFinance || yahooFinance;
const yf = new (YahooFinanceClass as any)();
import { GoogleGenerativeAI } from "@google/generative-ai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/stock/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const { range = "1y", interval = "1d" } = req.query;

      // Fetch historical data
      const queryOptions = { period1: "2023-01-01", interval: interval as any };
      // yahoo-finance2 uses 'range' or period1/period2. 
      // For simplicity, we'll fetch from a fixed date or calculate based on range.
      
      const endDate = new Date();
      let startDate = new Date();
      if (range === "1mo") startDate.setMonth(endDate.getMonth() - 1);
      else if (range === "6mo") startDate.setMonth(endDate.getMonth() - 6);
      else if (range === "1y") startDate.setFullYear(endDate.getFullYear() - 1);
      else if (range === "5y") startDate.setFullYear(endDate.getFullYear() - 5);
      else startDate.setFullYear(endDate.getFullYear() - 1);

      const result = await yf.historical(symbol, {
        period1: startDate,
        period2: endDate,
        interval: interval as any,
      });

      // Fetch summary profile for company info
      const quote = (await yf.quote(symbol)) as any;

      res.json({
        symbol,
        companyName: quote.longName || quote.shortName || symbol,
        history: result,
        currentPrice: quote.regularMarketPrice,
        change: quote.regularMarketChange,
        changePercent: quote.regularMarketChangePercent,
        currency: quote.currency,
      });
    } catch (error: any) {
      console.error("Error fetching stock data:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/backtest", (req, res) => {
    const { history, strategy } = req.body;
    if (!history || !Array.isArray(history)) {
      return res.status(400).json({ error: "Invalid history data" });
    }

    // Simple SMA Cross Strategy Backtest
    // Example: SMA20 and SMA50
    const sma20Period = 20;
    const sma50Period = 50;
    
    const results = [];
    let position = 0; // 0: none, 1: long
    let balance = 10000; // Starting with $10,000
    let shares = 0;
    let trades = 0;

    const prices = history.map((h: any) => h.close);
    
    const calculateSMA = (data: number[], period: number) => {
      const sma = [];
      for (let i = 0; i < data.length; i++) {
        if (i < period - 1) {
          sma.push(null);
        } else {
          const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
          sma.push(sum / period);
        }
      }
      return sma;
    };

    const sma20 = calculateSMA(prices, sma20Period);
    const sma50 = calculateSMA(prices, sma50Period);

    for (let i = 1; i < history.length; i++) {
      const curPrice = history[i].close;
      const prevSma20 = sma20[i - 1];
      const curSma20 = sma20[i];
      const prevSma50 = sma50[i - 1];
      const curSma50 = sma50[i];

      if (curSma20 && curSma50 && prevSma20 && prevSma50) {
        // Buy if SMA20 crosses above SMA50
        if (prevSma20 <= prevSma50 && curSma20 > curSma50 && position === 0) {
          shares = balance / curPrice;
          balance = 0;
          position = 1;
          trades++;
        }
        // Sell if SMA20 crosses below SMA50
        else if (prevSma20 >= prevSma50 && curSma20 < curSma50 && position === 1) {
          balance = shares * curPrice;
          shares = 0;
          position = 0;
          trades++;
        }
      }
    }

    const finalValue = position === 1 ? shares * history[history.length - 1].close : balance;
    const pnl = finalValue - 10000;
    const pnlPercent = (pnl / 10000) * 100;

    res.json({
      finalValue,
      pnl,
      pnlPercent,
      trades,
      stats: {
        sharpe: 1.5, // Mock for demo
        maxDrawdown: -12.4, // Mock for demo
      }
    });
  });

  // AI Insights Route
  app.post("/api/insights", async (req, res) => {
    try {
      const { symbol, data } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not set" });
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `You are a professional financial analyst. Analyze the following stock market data for ${symbol} and provide a brief, professional summary of trends and potential outlook. Data (last 30 days summary): ${JSON.stringify(data)}. Be concise and objective.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      res.json({ insights: text });
    } catch (error: any) {
      console.error("Error generating insights:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
