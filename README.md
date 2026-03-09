# Volatility Edge (VIX ETN) Strategy – Implementation Guide

This README distills the requirements from `PRD.txt` and the white paper *"The Volatility Edge — A Dual Approach For VIX ETNs Trading"* (esp. Table&nbsp;2, p.22; Sections&nbsp;3–6, pp.15–31) into a build/run guide for the production Python stack (3.11+) that backtests, evaluates, and trades the four rule sets (`Passive`, `eVRP`, `eVRP + BoC`, `eVRP + BoC + Sizing`). It is the canonical hand‑off for building the codebase before we begin TDD work.

---

## 1. Scope & Objectives

- **Parity with paper signals** – replicate the decision tables in Table&nbsp;2 (p.22) including ±2 % rebalance bands with a base-case assumption of zero explicit trading costs (5 bps remains a configurable override to match the paper when needed).
- **Signal timing (spec deviation)** – compute eRV30 from the latest 10 daily close-to-close SPY returns and form the entire signal snapshot (SPY, VIX, VIX3M) using the **same day's** close, then execute MOC orders at that same close. This assumes we can observe the close print before submitting a close order—an approximation noted as a limitation until intraday data is available.
- **Execution realism** – under the daily-data regime, assume fills occur at the official close (or adjusted close) and treat limit-on-close fallbacks as no-ops because only closing prices are modeled. Early-close nuances are noted but not simulated until intraday data returns.
- **Transparency** – produce Table‑3‑style metrics, Figure‑4/5 plots, blending analysis, daily audit logs, and reproducible configs, with clear callouts where the daily-only approximation diverges from the original spec.
- **Primary data** – start with Yahoo Finance (`yfinance`) daily OHLCV for SPY, VIX (`^VIX`), VIX3M (`^VIX3M`), UVXY, and SVXY. The data layer also exposes an `ibkr` provider (config at `data.ibkr`) that fetches 1‑minute bars and caches them under `data/ibkr_cache/*_1min.parquet` so we don't redownload between runs. When IBKR refuses VIX3M minute history, we automatically fall back to Yahoo's prior-close data for that symbol only.
- **Default instruments** – adopt the most active VIX ETNs (UVXY for long exposure, SVIX for short exposure) per Yahoo Finance volumes observed on 2025‑11‑08 09:56 PT.
- **Backtest vs. live split** – the historical backtest will always operate on daily closes; intraday data is reserved for future live/paper trading modules and treated as a separate concern.

Out of scope per PRD: VIX futures, swaps, or replicating proprietary ETN proxies—only ETF/ETN wrappers with configurable multipliers (e.g., SVIX, UVXY, VIXY).

---

## 2. Phased Implementation Plan

1. **Environment & Tooling**
   - Python 3.11+, `uv`/`poetry` (lockfile), `pytest` + `hypothesis`, `pandas`, `pyarrow`, `numpy`, `matplotlib`, `ib-insync`, `pydantic`.
   - Bootstrap repo with linting (`ruff`/`black` optional) and pre-commit if desired.
   - Target runtime is a single Apple Silicon (M4 Max) macOS host; document any architecture-specific steps (e.g., IBKR gateway install paths).
2. **Data Layer (`vol_edge/data/`)**
   - Contracts in `base.py` for schema/units (dates in ET, adjusted vs raw closes).
   - `yfinance_source.py` (daily OHLCV pulls for SPY, VIX, VIX3M, UVXY, SVXY) as the initial implementation; keep CSV/Parquet ingestion for offline fixtures and leave hooks for future IBKR/intraday adapters.
   - Rolling-window helpers to ensure the prior-close snapshot is available before emitting signals (enforce 10-day warm-up).
3. **Signal Engines (`vol_edge/signals/`)**
   - `realized_vol.py`: eRV30 per eq.(5), annualized, with calendar adjustments and early‑close shifts.
   - `term_structure.py`: VIX vs. VIX3M comparison with optional epsilon deadband (default 0, per PRD §15).
4. **Strategy Layer (`vol_edge/strategies/`)**
   - Base interface + four concrete implementations mirroring Table 2.
   - Configurable safety caps (`max_vol_exposure_pct`) and instrument multipliers for inverse/leveraged ETNs.
5. **Portfolio & Execution (`vol_edge/portfolio/`, `vol_edge/exec/`)**
   - Position tracking, notional→shares sizing, ±2 % rebalance logic, zero-cost default (configurable), and a close-to-close fill model (MOC assumed to fill at that day's close).
   - Execution module focuses on backtests only for now; IBKR live/paper wrappers remain TODO until we reinstate intraday feeds.
   - Basic calendar utilities for trading-day iteration; early-close shifts are noted but not simulated until we have intraday data.
6. **Reporting & CLI (`vol_edge/reports/`, `cli.py`)**
   - Metrics per Table 3 (CAGR, vol, Sharpe, Sortino, MDD, adj. MDD per rolling 20-day median definition on p.24).
   - Blending sweep (Figure 5) using the 0 → 100 % SPY weights in 5 % increments, equity/drawdown plots (Figure 4), CSV exports of monthly/annual returns (Appendix B).
   - CLI: `vol-edge backtest|blend|paper|live|report`.
7. **Examples & Docs**
   - `examples/backtest_evrp_boc_sizing.yml` config template.
   - `examples/Walkthrough.ipynb` to load data, run one strategy, plot, and export reports.
8. **Web UI** (NEW)
   - Modern, mobile-first React interface for running backtests
   - Interactive configuration forms with real-time results
   - Performance metrics visualization with KPI cards and equity charts
   - Daily report tables and run history
   - See `WEB_UI.md` for detailed documentation

Each phase should follow TDD: author failing unit/property tests before implementation, request approval, and iterate until green. Larger milestones (e.g., completing phases 2–5) should start with an ExecPlan stored under `.agents/<feature>/PLAN.md` per team workflow.

---

## CLI Usage

```bash
# Run a backtest
python -m vol_edge.cli backtest --config tmp_config.yml

# Generate a daily report
python -m vol_edge.cli report --config tmp_config.yml --output daily_report.csv

# Run the Web UI
npm run dev  # Opens at http://localhost:5173
```

## Web UI Quick Start

The included web interface provides an easy way to run and visualize backtests:

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or build for production
npm run build
npm start
```

See `WEB_UI.md` for complete documentation.

---

*Last updated:* December 2024 - Web UI added.