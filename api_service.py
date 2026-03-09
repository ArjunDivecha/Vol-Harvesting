"""API service layer for Vol Edge Web UI."""

from __future__ import annotations

import json
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional

from vol_edge.config import AppConfig, load_config
from vol_edge.exec.backtest import run_backtest
from vol_edge.reports import compute_metrics, build_daily_report


# Persistence directory for run artifacts
RUNS_DIR = Path.home() / ".vol_edge_runs"
RUNS_DIR.mkdir(exist_ok=True)


def _serialize_date(obj):
    """JSON serializer for datetime and Pandas Timestamp objects."""
    if hasattr(obj, 'isoformat'):
        return obj.isoformat()
    if hasattr(obj, 'tolist'):
        return obj.tolist()
    raise TypeError(f"Type {type(obj)} not serializable")


def _save_run(result: dict, config: AppConfig) -> str:
    """Save a run artifact to disk and return the run ID."""
    run_id = str(uuid.uuid4())
    timestamp = datetime.now()
    
    run_data = {
        "run_id": run_id,
        "timestamp": timestamp.isoformat(),
        "config": config.model_dump(mode='json'),
        "result": result,
    }
    
    run_file = RUNS_DIR / f"{run_id}.json"
    run_file.write_text(json.dumps(run_data, default=_serialize_date, indent=2))
    
    return run_id


def _load_run(run_id: str) -> Optional[dict]:
    """Load a run artifact from disk."""
    run_file = RUNS_DIR / f"{run_id}.json"
    if not run_file.exists():
        return None
    return json.loads(run_file.read_text())


def _list_runs(limit: int = 10) -> List[dict]:
    """List recent runs, most recent first."""
    if not RUNS_DIR.exists():
        return []
    
    runs = []
    for run_file in sorted(RUNS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime, reverse=True):
        try:
            run_data = json.loads(run_file.read_text())
            runs.append({
                "run_id": run_data["run_id"],
                "timestamp": run_data["timestamp"],
                "strategy": run_data["config"]["strategy"]["name"],
                "start_date": run_data["config"]["backtest"]["start_date"],
                "end_date": run_data["config"]["backtest"].get("end_date") or "present",
                "final_equity": run_data["result"]["metrics"]["final_equity"],
                "cagr": run_data["result"]["metrics"]["cagr"],
                "sharpe": run_data["result"]["metrics"]["sharpe"],
                "max_drawdown": run_data["result"]["metrics"]["max_drawdown"],
            })
        except Exception:
            continue
        if len(runs) >= limit:
            break
    
    return runs


def run_backtest_service(config_dict: dict) -> dict:
    """Run a backtest and return JSON-serializable results."""
    try:
        config = load_config(config_dict)
        result = run_backtest(config)
        metrics = compute_metrics(result.equity_curve)
        
        # Build daily report
        df = build_daily_report(result, config)
        
        # Prepare output
        output = {
            "metrics": {
                "final_equity": float(result.equity_curve.iloc[-1]),
                "starting_equity": float(result.equity_curve.iloc[0]),
                "records": len(result.records),
                "cagr": metrics.cagr,
                "volatility": metrics.volatility,
                "sharpe": metrics.sharpe,
                "sortino": metrics.sortino,
                "max_drawdown": metrics.max_drawdown,
                "adjusted_max_drawdown": metrics.adjusted_max_drawdown,
            },
            "equity_curve": {
                "dates": result.equity_curve.index.astype(str).tolist(),
                "values": result.equity_curve.astype(float).tolist(),
            },
            "benchmark_curve": {
                "dates": result.benchmark_curve.index.astype(str).tolist(),
                "values": result.benchmark_curve.astype(float).tolist(),
            },
            "daily_report": df.to_dict(orient='records'),
            "records_count": len(result.records),
        }
        
        # Save run artifact
        run_id = _save_run(output, config)
        output["run_id"] = run_id
        
        return output
    except Exception as e:
        import traceback
        return {
            "error": str(e),
            "traceback": traceback.format_exc(),
        }


def build_report_service(config_dict: dict) -> dict:
    """Build a daily report for a given config."""
    try:
        config = load_config(config_dict)
        result = run_backtest(config)
        df = build_daily_report(result, config)
        
        metrics = compute_metrics(result.equity_curve)
        
        return {
            "metrics": {
                "final_equity": float(result.equity_curve.iloc[-1]),
                "cagr": metrics.cagr,
                "sharpe": metrics.sharpe,
                "max_drawdown": metrics.max_drawdown,
            },
            "daily_report": df.to_dict(orient='records'),
            "records_count": len(result.records),
        }
    except Exception as e:
        import traceback
        return {
            "error": str(e),
            "traceback": traceback.format_exc(),
        }


def main():
    """CLI entry point for API service."""
    import sys
    
    if len(sys.argv) < 2:
        print(json.dumps({"error": "No command specified"}))
        sys.exit(1)
    
    command = sys.argv[1]
    
    if command == "backtest":
        config_str = sys.argv[2]
        config_dict = json.loads(config_str)
        result = run_backtest_service(config_dict)
        print(json.dumps(result, default=_serialize_date))
    
    elif command == "report":
        config_str = sys.argv[2]
        config_dict = json.loads(config_str)
        result = build_report_service(config_dict)
        print(json.dumps(result, default=_serialize_date))
    
    elif command == "list_runs":
        runs = _list_runs()
        print(json.dumps(runs, default=_serialize_date))
    
    elif command == "get_run":
        run_id = sys.argv[2]
        run = _load_run(run_id)
        if run:
            print(json.dumps(run, default=_serialize_date))
        else:
            print(json.dumps({"error": "Run not found"}))
    
    else:
        print(json.dumps({"error": f"Unknown command: {command}"}))
        sys.exit(1)


if __name__ == "__main__":
    main()