# Cash-Flow Forecasting Dashboard (UMDAC Datathon 2025)

**Team project** · UMDAC Datathon 2025, "Cash Flow Challenge" · Universiti Malaya
Built by **Lim Lian Ching** with his team (AI-assisted development).

A finance team needs short-term visibility of net cash and ending balances across several legal entities, plus flags for weeks that need review. This project has two parts:

1. **Data pipeline** (`server/main.py`, Python + DuckDB): loads the transaction, cash-balance, category, country and exchange-rate tables, removes duplicate rows, joins them, and keeps only records whose document, local and USD amounts and dates agree within the exchange rate. The cleaned table feeds the dashboard.
2. **Dashboard** (`client/`, React 19 + TypeScript + Vite + Recharts):
   - CSV upload and inflow / outflow views by category and country
   - **Weekly net-cash forecast** by linear regression on the last 24 weeks, with an adjustable horizon (default 6 months)
   - **Backtest mode** that holds out the most recent weeks and compares the forecast with actual cash flow
   - A **liquidity signal** (oversupply / critical risk / hold) from upper and lower bands around the forecast

## Data

The competition dataset belongs to the organisers and is **not included**. `client/sample_data.csv` is a small made-up file with the same columns, so the dashboard can be tried without it.

## Run

```bash
# dashboard
cd client
npm install
npm run dev        # then upload client/sample_data.csv

# pipeline (needs the original CSV files next to main.py)
cd server
pip install duckdb pandas
python main.py     # writes output.csv
```

## Why linear regression

The aim was a forecast a finance team can read and check: a trend line over the last 24 weeks is simple to explain and to backtest. Its limit is that it ignores seasonality and one-off events, which is what the backtest view is there to show.
