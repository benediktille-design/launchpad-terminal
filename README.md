# Launchpad Terminal

A dark, amber-on-black market terminal for Windows, inspired by professional trading terminals and built only on free data sources. No API keys, no account, no subscription.

> Not affiliated with Bloomberg L.P. or any data vendor. Market data is delayed (~15 min, crypto live) and for information only. This is not investment advice.

## Features

- **Launchpad pages** (menu *Pages*): Main, Risk, Company, Macro, Monitor. Each page is a grid of panels you can rearrange by dragging a panel header onto another one.
- **Command line** (top left, just start typing), e.g. `NQ GP`, `NVDA FA`, `SPRD SPX BTC`, `COT GC`, `FUT CL`, `ECTR USA`, `GLOBE`, `VPRO ES`, `MC NQ HESTON`, `RND SPY`, `YCRV`, `ALRT NQ > 25000`, `HELP`.
- **Function windows**: functions open as movable, resizable windows inside the app (drag the red title bar, double-click it to maximize, ESC closes the top window).
- **Panels and functions**:
  - GMM (global macro movers), WEI (world indices with open/closed status), HMOV (heat monitor with 52-week range), MOST, IMAP (treemap), MOV
  - GP (line chart with volume, moving averages, crosshair, zoom, PNG export), G (normalized intraday), GRID4 (cross-asset charts), SEAS (seasonality), SPRD (spread analysis with stats and histogram)
  - DES / CO (company dashboard), FA (10-K financials from SEC EDGAR), EARN (earnings calendar)
  - WB (US Treasuries, ECB euro curves), VOL (VIX term structure and vol indices), FUT (futures curves), COT (CFTC positioning), CORR (correlation matrix)
  - ECO (economic calendar), ECTR (trade flow, UN Comtrade), N (news)
  - MC (Monte Carlo: GBM, Merton jump diffusion, Heston; 3D path-intensity surface, fan chart, VaR/CVaR, target probability)
  - RND (risk-neutral implied density via Breeden-Litzenberger from delayed Nasdaq option chains; 3D density by expiry, IV smile)
  - YCRV (US Treasury par yield curve as 3D surface over time, 2s10s / 3m10y spreads, tenor monitor)
  - GLOBE (3D world equity map), VPRO (3D volume cloud with volume profile), GC (3D futures curve surface)
  - MAP (crop and weather map) and OIL (oil monitor)
  - ALRT (price alerts with sound and Windows notification)

## Data sources (all free, no key)

Yahoo Finance chart API (prices), ForexFactory weekly calendar, Google News / CNBC / Yahoo / EIA RSS, Open-Meteo (weather), SEC EDGAR (financials), ECB Data API (euro yields), CFTC Socrata (COT), Nasdaq (earnings, option chains), U.S. Treasury (par yield curve), UN Comtrade (trade flow), world-atlas / Natural Earth (map shapes). Globe textures and the bundled `three.js` are from the three.js project (MIT).

## Requirements

- Windows 10 or 11
- Microsoft Edge (preinstalled on Windows). Without Edge, the default browser is used.
- Internet connection

## Option 1: Run the .exe (easiest)

1. Download `LaunchpadTerminal.exe` from the [Releases](../../releases) page.
2. Double-click it. The data server starts in the background and the terminal opens in its own window.
3. The first start takes about 30 seconds until all quotes are loaded.
4. Close the terminal window. The program exits by itself a few seconds later.

Windows SmartScreen may warn about an unknown publisher on the first start, because the file is not code-signed. Click **More info**, then **Run anyway**.

## Option 2: Run from source

```powershell
git clone https://github.com/<your-account>/launchpad-terminal.git
cd launchpad-terminal
python -m pip install -r requirements.txt
python launchpad.py
```

Python 3.10 or newer is required. The app serves the files in `web/` on `http://localhost:8777`. You can also open `http://localhost:8777/terminal.html` in any browser while it runs.

## Option 3: Build the .exe yourself

```powershell
python -m pip install -r requirements.txt pyinstaller
python build_exe.py
```

The result is `dist\LaunchpadTerminal.exe` (about 50 MB, everything included).

## Where settings are stored

Panel layout, alerts and command history are stored in the app's own Edge profile under `%LOCALAPPDATA%\LaunchpadTerminal`. The quote cache is stored in the same folder. Delete this folder to reset everything.

## Notes and limits

- Yahoo Finance is an unofficial endpoint and may throttle or change without notice.
- Futures intraday data is not available on weekends. The Monitor page then shows the last trading session.
- Non-US/EU sovereign yields in WB are marked DEMO.
- The live jets/tankers layer of the MAP view is not part of this app and stays empty.
