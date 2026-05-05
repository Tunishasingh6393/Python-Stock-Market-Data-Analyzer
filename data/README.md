# 📊 Data Directory

This directory manages the raw and processed datasets used by the Analytical Engine.

## 📂 Structure
- `raw/`: Unmodified CSV files directly from providers.
- `processed/`: Cleaned datasets with calculated returns and indicators.
- `cache/`: Temporary storage for API responses to optimize performance.

## 📝 Sample Data Format (OHLCV)
| Date | Open | High | Low | Close | Volume |
|---|---|---|---|---|---|
| 2023-05-01 | 169.28 | 170.45 | 168.64 | 169.59 | 52,472,900 |
| 2023-05-02 | 170.09 | 170.35 | 167.54 | 168.54 | 48,425,700 |

## ⚙️ Data Pipeline
1. **Ingestion**: Fetched via `yfinance` or manual CSV upload.
2. **Validation**: Check for missing dates or price anomalies.
3. **Storage**: Saved as parquet or CSV for offline analysis.
