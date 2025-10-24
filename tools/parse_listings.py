#!/usr/bin/env python3
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSV_PATH = ROOT / "listings.csv"
OUT_ALL = ROOT / "listings_stock_symbols.json"
OUT_TOP = ROOT / "listings_stock_symbols_top200.json"

symbols = []
with CSV_PATH.open(newline='', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        # Normalize keys: assetType is available
        at = row.get('assetType') or row.get('assettype') or row.get('asset_type')
        status = row.get('status', '').strip()
        symbol = (row.get('symbol') or '').strip()
        if not symbol:
            continue
        if at and at.strip().lower() == 'stock' and status.lower() == 'active':
            symbols.append(symbol)

# Write full list
with OUT_ALL.open('w', encoding='utf-8') as f:
    json.dump(symbols, f, indent=2, ensure_ascii=False)

# Write top 200
with OUT_TOP.open('w', encoding='utf-8') as f:
    json.dump(symbols[:200], f, indent=2, ensure_ascii=False)

print(f"Wrote {len(symbols)} stock symbols to: {OUT_ALL}")
print(f"Wrote top {min(200, len(symbols))} stock symbols to: {OUT_TOP}")
