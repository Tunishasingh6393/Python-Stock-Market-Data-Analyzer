"""
Stock Market Data Analyzer (Python Version)
Built for: Python Course Project / Portfolio
Goal: Fetch data, analyze trends, calculate indicators, and visualize results.
"""

import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import yfinance as yf
from datetime import datetime, timedelta

# Set style for charts
sns.set_theme(style="darkgrid")
plt.rcParams['figure.figsize'] = [12, 6]

class StockAnalyzer:
    def __init__(self, ticker):
        self.ticker = ticker
        self.data = None
        self.indicators = {}

    def fetch_data(self, period="1y"):
        """Ingests historical data from Yahoo Finance"""
        print(f"[*] Fetching data for {self.ticker}...")
        try:
            stock = yf.Ticker(self.ticker)
            self.data = stock.history(period=period)
            if self.data.empty:
                raise ValueError("No data found. Check ticker symbol.")
            print("[+] Data fetched successfully.")
            return self.data
        except Exception as e:
            print(f"[!] Error: {e}")
            return None

    def clean_data(self):
        """Cleans and prepares data"""
        if self.data is None: return
        # Check for missing values
        self.data.dropna(inplace=True)
        # Add basic columns
        self.data['Daily_Return'] = self.data['Close'].pct_change()
        print("[+] Data cleaned and daily returns calculated.")

    def calculate_indicators(self):
        """Computes technical indicators"""
        if self.data is None: return
        print("[*] Calculating SMA20, SMA50, and Volatility...")
        self.data['SMA20'] = self.data['Close'].rolling(window=20).mean()
        self.data['SMA50'] = self.data['Close'].rolling(window=50).mean()
        self.data['Volatility'] = self.data['Daily_Return'].rolling(window=21).std() * np.sqrt(252)
        print("[+] Indicators updated.")

    def generate_report(self):
        """Generates a summary report of findings"""
        if self.data is None: return
        
        current_price = self.data['Close'].iloc[-1]
        high_52w = self.data['High'].max()
        low_52w = self.data['Low'].min()
        avg_volatility = self.data['Volatility'].mean()
        total_ret = ((self.data['Close'].iloc[-1] / self.data['Close'].iloc[0]) - 1) * 100

        report = f"""
=========================================
STOCK ANALYSIS REPORT: {self.ticker}
Generated on: {datetime.now().strftime('%Y-%m-%d')}
=========================================
Current Price: {current_price:.2f}
52-Week High:  {high_52w:.2f}
52-Week Low:   {low_52w:.2f}
-----------------------------------------
Performance (Period): {total_ret:.2f}%
Average Volatility:   {avg_volatility:.2f}
-----------------------------------------
Summary: {self.get_trend_summary()}
=========================================
        """
        print(report)
        with open(f"{self.ticker}_report.txt", "w") as f:
            f.write(report)
        print(f"[+] Report saved to {self.ticker}_report.txt")

    def get_trend_summary(self):
        sma20 = self.data['SMA20'].iloc[-1]
        sma50 = self.data['SMA50'].iloc[-1]
        if sma20 > sma50:
            return "BULLISH TREND (SMA20 > SMA50)"
        else:
            return "BEARISH TREND (SMA20 < SMA50)"

    def plot_charts(self):
        """Visualizes the data"""
        if self.data is None: return
        
        # 1. Price and SMAs
        plt.figure(figsize=(14, 7))
        plt.plot(self.data['Close'], label='Close Price', color='blue', alpha=0.6)
        plt.plot(self.data['SMA20'], label='SMA 20', color='orange', linestyle='--')
        plt.plot(self.data['SMA50'], label='SMA 50', color='red', linestyle='--')
        plt.title(f"{self.ticker} Price Trend & Moving Averages")
        plt.legend()
        plt.savefig(f"{self.ticker}_price_trend.png")
        print(f"[+] Chart saved: {self.ticker}_price_trend.png")

        # 2. Daily Returns Distribution
        plt.figure(figsize=(10, 5))
        sns.histplot(self.data['Daily_Return'].dropna(), kde=True, color='purple')
        plt.title(f"{self.ticker} Daily Returns Distribution")
        plt.savefig(f"{self.ticker}_returns_dist.png")
        print(f"[+] Chart saved: {self.ticker}_returns_dist.png")
        
        plt.close('all')

def main():
    print("--- Stock Market Data Analyzer (Python) ---")
    ticker = input("Enter Ticker Symbol (e.g. AAPL, MSFT, BTC-USD): ").upper()
    if not ticker: ticker = "AAPL"
    
    analyzer = StockAnalyzer(ticker)
    if analyzer.fetch_data() is not None:
        analyzer.clean_data()
        analyzer.calculate_indicators()
        analyzer.generate_report()
        analyzer.plot_charts()
        print("\n[✔] Analysis Complete. Review the generated files.")

if __name__ == "__main__":
    main()
