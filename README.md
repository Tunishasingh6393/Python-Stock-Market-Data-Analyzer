# 📈 Stock Market Data Analyzer

A production-grade financial analysis platform that combines **Python's quantitative power** with a **Modern React Dashboard**. This project is designed as "Proof of Work" for Python Developers and Financial Data Analysts.

---

## 🏗️ Project Structure

The project follows a clean, modular architecture suitable for GitHub distribution:

```text
Stock-Market-Data-Analyzer/
├── data/           # Raw .csv market data and cleaned data cache
├── notebooks/      # Jupyter Notebooks (.ipynb) for EDA and Research
├── src/            # Frontend Source: React 19 + TypeScript Dashboard
├── outputs/        # Generated charts, backtest curves, and heatmaps
├── images/         # High-resolution screenshots for documentation
├── reports/        # Automated analysis summaries (.txt, .pdf)
├── docs/           # Technical Specs & Interview Prep guides
├── main.py         # Primary Analytical Engine (Python Entry Point)
├── requirements.txt # Python Environment Dependencies
├── server.ts       # Backend API Layer (Express + Yahoo Finance)
└── README.md       # Project Overview & Industry Documentation
```

---

## 🧩 Folder Explanations

- **`data/`**: Separation of data from code. This folder allows you to scale to hundreds of symbols without cluttering the root.
- **`notebooks/`**: Where the logic begins. Great for showing recruiters your step-by-step thinking process.
- **`src/`**: Built with Vite and React for real-time visualization of the Python logic.
- **`outputs/`**: Any chart or report generated programmatically is saved here for easy sharing.
- **`main.py`**: A modular script handling data fetching (`yfinance`), cleaning (`pandas`), and plotting (`matplotlib`).

---

## 🛠️ Industry Tech Stack

| Domain | Technology |
|---|---|
| **Language** | Python 3.11+, TypeScript |
| **Analysis** | Pandas, NumPy, TA-Lib (Technical Analysis) |
| **Visualization** | Recharts (Web), Matplotlib/Seaborn (Python) |
| **API/Backend** | Express.js, Node.js, Yahoo Finance API |
| **UI Design** | Tailwind CSS, Lucide Icons, Framer Motion |

---

## 📊 System Architecture

### Workflow
1.  **Data Ingestion**: Fetch OHLCV data using `yfinance` API.
2.  **Cleaning**: Handle null values and compute daily returns.
3.  **Indicators**: Calculate 20/50-day SMA and RSI momentum.
4.  **Backtesting**: Simulate "Golden Cross" strategy returns.
5.  **Visualization**: Render interactive time-series charts in the React Dashboard.
6.  **AI Insights**: Gemini 1.5 Flash generates a professional outlook summary.

---

## 🚀 How to Run

### Python Engine
```bash
pip install -r requirements.txt
python main.py
```

### Web Dashboard
```bash
npm install
npm run dev
```

---

## 📈 Learning Outcomes

- **Quantitative Finance**: Implementing vectorized backtests and indicator logic.
- **Full-Stack Proficiency**: Connecting a Node.js API to a Python-driven analytical framework.
- **Professional Documentation**: Creating a structured codebase that meets industry standards for open-source projects.

---

## ⚠️ Disclaimer
*This project is for educational purposes only. It is not financial advice. All investments carry risk.*

**Designed for Career Excellence in FinTech.**
