#!/usr/bin/env python
"""Verify that VIX3M is now the default IBKR VIX symbol."""

from vol_edge.config import IBKRConnectionConfig, AppConfig, load_config

# Test 1: Verify default config uses VIX3M
print("Test 1: Default IBKRConnectionConfig")
default_config = IBKRConnectionConfig()
print(f"  vix_symbol: {default_config.vix_symbol}")
print(f"  vix3m_symbol: {default_config.vix3m_symbol}")
assert default_config.vix_symbol == "VIX3M", f"Expected VIX3M, got {default_config.vix_symbol}"
print("  [OK] Default vix_symbol is VIX3M")

# Test 2: Verify full config loads with VIX3M
print("\nTest 2: Full AppConfig with IBKR provider")
config = AppConfig(
    instruments={
        "long_vol": {"symbol": "UVXY"},
        "short_vol": {"symbol": "SVXY"}
    },
    data={
        "provider": "ibkr"
    },
    backtest={
        "start_date": "2020-01-01"
    }
)
vix_sym = config.data.ibkr.vix_symbol
vix3m_sym = config.data.ibkr.vix3m_symbol
print(f"  data.ibkr.vix_symbol: {vix_sym}")
print(f"  data.ibkr.vix3m_symbol: {vix3m_sym}")
assert vix_sym == "VIX3M", f"Expected VIX3M, got {vix_sym}"
print("  [OK] Full config vix_symbol is VIX3M")

# Test 3: Verify the symbol will be used correctly
print("\nTest 3: Verify symbol usage in snapshots path")
from vol_edge.data.ibkr.snapshots import _prepare_minutes
from vol_edge.data.ibkr.downloader import _vix_contract
symbol_used = config.data.ibkr.vix_symbol
contract = _vix_contract(symbol_used)
print(f"  Symbol used: {symbol_used}")
print(f"  Contract symbol: {contract.symbol}")
print(f"  Contract secType: {contract.secType}")
print(f"  Contract exchange: {contract.exchange}")
assert symbol_used == "VIX3M", f"Expected VIX3M, got {symbol_used}"
assert contract.symbol == "VIX3M", f"Contract symbol should be VIX3M"
print("  [OK] Snapshot builder will use VIX3M symbol")

print("\n" + "="*60)
print("All verification tests passed!")
print("IBKR data path now uses VIX3M instead of ^VIX")
print("="*60)