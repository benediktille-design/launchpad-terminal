# Changelog

## Update – December 2026

### New functions (3D windows, menu *Launchpad → Quant & 3D* and *Views → Quant*)
- **`MC NQ` – Monte Carlo simulation**
  - Models: GBM, Merton jump diffusion and Heston, calibrated from 2 years of daily data.
  - 3D path-intensity surface (horizon × price × density).
  - Fan chart, terminal distribution with VaR/CVaR, probability of hitting a target.
  - Horizon 1M–1Y and 1,000–10,000 paths, e.g. `MC ES JUMP`, `MC BTC HESTON`.
- **`YCRV` – US Treasury curve**
  - Daily par yields from treasury.gov (1M–30Y) as a 3D surface over about 2 years.
  - Curve now vs 1W / 1M / 1Y ago, 2s10s and 3m10y spreads, tenor table with bp changes.
- **`RND SPY` – risk-neutral implied density**
  - Breeden–Litzenberger on a smoothed implied-vol smile from delayed Nasdaq option chains.
  - 3D density for 10 expiries, IV smile, comparison with lognormal, P(> ±10%).
  - Tickers: SPY, QQQ, IWM, GLD, TLT, USO, NVDA, AAPL, TSLA.

### Fixes
- Monte Carlo:
  - no more empty window when a model was clicked before the data loaded
  - no overlapping axis labels
  - the 3D surface is no longer flattened by the day-1 spike
  - stale responses no longer overwrite a newer ticker
  - the target line stays visible
  - faster percentiles with 10,000 paths
- About 8 KB of dead code removed: the old 2D globe, the old 2D volume cloud and an unused animation loop.
- Optional `LP_PORT` environment variable for the data server (default 8777).
