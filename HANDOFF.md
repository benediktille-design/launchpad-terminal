# HANDOFF – for the AI assistant (Claude Code or similar) that sets this up

Short version for the human: unzip the folder, open Claude Code in it and say:

> **"Read HANDOFF.md and start the terminal for me."**

---

## Task for the assistant

Set up and start **Launchpad Terminal** on this Windows PC. It is a local market terminal: a small Python data server (`launchpad.py`) plus a web app (`web/`), shown in a Microsoft Edge app window. It uses only free public data. No API keys, accounts or secrets are needed. Do not ask the user for any.

### Steps

1. **Check Python 3.10 or newer.** Run `python --version` (or `py --version`).
   - If it is missing, install it with `winget install -e --id Python.Python.3.12`, or ask the user to install it from python.org with "Add to PATH" ticked.
2. **Install the one dependency** from this folder: `python -m pip install -r requirements.txt` (only `requests`).
3. **Start the app:** `python launchpad.py`
   - It serves `web/` on `http://localhost:8777` and opens an Edge app window with `terminal.html?screen=main`.
   - If Edge is missing, the default browser opens instead.
   - The process ends by itself shortly after the terminal window is closed.
   - Run it in the background or a separate terminal so it keeps running.
4. **Verify it works:**
   - `http://localhost:8777/api/markt` should return JSON with a non-empty `"q"` after about 30 seconds of loading.
   - The window shows clocks, panels and quotes.
5. **Optional: build a one-click .exe** for the user: `python -m pip install pyinstaller`, then `python build_exe.py`. The result is `dist\LaunchpadTerminal.exe`; offer to put a copy on the Desktop.

### Troubleshooting

- **Port 8777 busy:** another copy is running. The app then only opens a window. Close the old one or use it.
- **Quotes empty after more than 60 seconds:** check internet access to `query1.finance.yahoo.com`. Corporate firewalls may block it.
- **DNS errors for some hosts on IPv6-only resolvers:** `launchpad.py` already forces IPv4.
- **SmartScreen warning on a self-built .exe:** this is expected for unsigned files. Choose "More info", then "Run anyway".

### Usage hints to pass on to the user

- **Command line:** just start typing in the orange box at the top left, e.g. `NQ GP`, `NVDA FA`, `SPRD SPX BTC`, `COT GC`, `GLOBE`, `VPRO ES`, `HELP`.
- **Menus:** *Launchpad* holds all functions, *Pages* switches between the 5 layouts, *Views* holds the 3D views and tools.
- **Function windows:** functions open as windows. Drag the red title bar to move one, double-click it to maximize, press ESC to close it.
- **Data delay:** data is about 15 minutes delayed (crypto live). It is for information only, not investment advice.

### Contents of this package

- `launchpad.py`: data server and window launcher
- `build_exe.py`: builds the .exe
- `requirements.txt`: Python dependencies
- `web/`: the terminal web app, the bundled three.js library and the globe textures
- `README.md`: the full description

The crop and weather map (`MAP`) is not included in this small package, because its data is too large for chat uploads. All other functions work.
