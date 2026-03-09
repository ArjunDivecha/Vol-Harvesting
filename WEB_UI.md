# Vol Edge Web UI

A modern, mobile-first web interface for running and analyzing volatility strategy backtests.

## Features

- **Interactive Backtest Configuration**: Full control over strategy parameters, instruments, and date ranges
- **Real-time Results**: Instant visualization of equity curves, metrics, and daily reports
- **Multiple Strategy Support**: 
  - Passive (Static Short Vol)
  - eVRP (Expected Volatility Risk Premium)
  - eVRP + BoC (Basis of Curve)
  - eVRP + BoC + Sizing (Dynamic)
- **Performance Metrics**: CAGR, Sharpe, Sortino, Max Drawdown, Volatility
- **Equity Curve Charts**: Interactive visualization with benchmark comparison
- **Daily Reports**: Paginated table showing regime, positions, and P&L
- **Run History**: View and reload recent backtest runs
- **Responsive Design**: Optimized for desktop, tablet, and mobile

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+ with pip

### Installation

1. Install Python dependencies:
```bash
pip3 install pandas numpy yfinance pydantic pyyaml ib-insync
```

2. Install Node dependencies:
```bash
npm install
```

### Running the Application

**Development mode** (with hot reload):
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

**Production mode**:
```bash
npm run build
npm start
```

The application will run on http://localhost:3001

### Using the Web UI

1. Open http://localhost:5173 (dev) or http://localhost:3001 (production)
2. Configure your backtest settings:
   - Select strategy type
   - Choose start/end dates
   - Set initial equity
   - Adjust parameters (max exposure, rebalance threshold, etc.)
3. Click "Run Backtest"
4. View results:
   - KPI cards showing key metrics
   - Equity curve chart vs SPY benchmark
   - Daily report table with regime and P&L details

### Quick Presets

The UI includes three quick presets:
- **Default**: eVRP+BoC+Sizing (2012-2020, $100K)
- **Short Only**: Passive strategy with static short vol
- **Long Sample**: Smaller 2-year sample (2023-2024, $50K)

## API Endpoints

### POST /api/backtest
Run a backtest with the provided configuration.

**Request:**
```json
{
  "config": {
    "instruments": {
      "long_vol": { "symbol": "UVXY" },
      "short_vol": { "symbol": "SVXY" }
    },
    "data": { "provider": "yfinance" },
    "strategy": {
      "name": "evrp_boc_sizing",
      "max_vol_exposure_pct": 0.4,
      "size_rule_divisor": 100
    },
    "backtest": {
      "start_date": "2023-01-01",
      "initial_equity": 100000
    }
  }
}
```

**Response:**
```json
{
  "metrics": {
    "final_equity": 52106.65,
    "cagr": 0.0795,
    "sharpe": 1.7288,
    "max_drawdown": -0.0243
  },
  "equity_curve": {
    "dates": ["2023-06-15", ...],
    "values": [50000.0, 50126.84, ...]
  },
  "daily_report": [...]
}
```

### GET /api/runs
List recent backtest runs.

### GET /api/runs/:runId
Get details of a specific run.

## Architecture

### Frontend (React + Vite)
- **React 19**: UI framework
- **React Router**: Client-side routing
- **React Bootstrap**: Component library
- **Recharts**: Interactive charts
- **Axios**: HTTP client

### Backend (Express + Python)
- **Express.js**: Web server and API layer
- **Python 3.11**: Backtest computation engine
- **api_service.py**: JSON-friendly service layer
- **Market Data**: Yahoo Finance (yfinance), CSV, or IBKR

### Run Persistence
Backtest runs are stored as JSON artifacts in `~/.vol_edge_runs/` for easy retrieval and analysis.

## Development

### Project Structure
```
src/
├── components/
│   ├── Backtest.jsx       # Main backtest page
│   ├── ConfigEditor.jsx   # Configuration form
│   ├── MetricsCard.jsx    # KPI display
│   ├── EquityChart.jsx    # Equity curve visualization
│   ├── DailyTable.jsx     # Daily report table
│   ├── RecentRuns.jsx     # Run history panel
│   └── Header.jsx         # Navigation header
├── api/
│   └── index.js           # API client
└── main.jsx               # App entry point

api_service.py             # Python API service layer
server.js                  # Express server
```

### Adding New Features

1. **New Strategy Type**: Add option in `ConfigEditor.jsx`, ensure Python backend supports it
2. **Additional Metrics**: Update `MetricsCard.jsx` and Python `metrics.py`
3. **New Charts**: Add new component using Recharts, include in `Backtest.jsx`
4. **API Endpoints**: Add route in `server.js`, implement handler in `api_service.py`

### Testing

Run Python API directly:
```bash
python3 api_service.py backtest '{"instruments": {"long_vol": {"symbol": "UVXY"}, "short_vol": {"symbol": "SVXY"}}, "data": {"provider": "yfinance"}, "strategy": {"name": "evrp_boc_sizing"}, "backtest": {"start_date": "2023-01-01", "initial_equity": 50000}}'
```

## Troubleshooting

### Port Already in Use
Change port in `package.json` scripts:
```json
"dev": "concurrently \"vite --port 5174\" \"node server.js\""
```

### Python Module Not Found
Install missing dependencies:
```bash
pip3 install pandas numpy yfinance pydantic pyyaml
```

### Build Warnings
The large bundle size (~694KB) is expected and includes React, Bootstrap, and Recharts. Consider manual chunking for production optimization.

## License

Same as the main Vol Edge project.