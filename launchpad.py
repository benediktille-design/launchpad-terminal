"""Launchpad Terminal – eine Datei: Datenserver + Fenster. Schließt man alle Terminal-Fenster, beendet sich das Programm."""
import ctypes, json, os, socket, subprocess, sys, threading, time, webbrowser
from ctypes import wintypes
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import requests
import urllib3.util.connection as _uc; _uc.allowed_gai_family = lambda: socket.AF_INET

HIER = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent / "web"))
DATA = Path(os.environ.get("LOCALAPPDATA", Path.home())) / "LaunchpadTerminal"; DATA.mkdir(parents=True, exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0"}
TICKER = {"CL_F": "CL=F", "BZ_F": "BZ=F", "AMLP": "AMLP", "XLE": "XLE", "USO": "USO", "PAA": "PAA", "PAGP": "PAGP", "ENB": "ENB", "OKE": "OKE", "ET": "ET",
          "EPD": "EPD", "MPLX": "MPLX", "TRGP": "TRGP", "NGL": "NGL", "TRP": "TRP", "SOBO": "SOBO", "PSX": "PSX", "NQ_F": "NQ=F"}
Q = {"kurse": {}, "zeit": None, "news": [], "news_zeit": None}
UA = {"User-Agent": "Mozilla/5.0"}
def kurse_schleife():
    while True:
        k = {}
        for t, y in TICKER.items():
            try:
                m = requests.get(f"https://query1.finance.yahoo.com/v8/finance/chart/{y}?range=1d&interval=5m", headers=UA, timeout=20).json()["chart"]["result"][0]
                me, cl = m["meta"], [c for c in m["indicators"]["quote"][0]["close"] if c is not None]
                k[t] = dict(last=me["regularMarketPrice"], prev=me.get("chartPreviousClose") or me.get("previousClose"), zeit=me["regularMarketTime"], intraday=[round(c, 3) for c in cl])
            except Exception: pass
        Q["kurse"], Q["zeit"] = k, time.time()
        time.sleep(60)
def news_schleife():
    import xml.etree.ElementTree as ET_
    from email.utils import parsedate_to_datetime
    while True:
        out = []
        for quelle, url in [("EIA", "https://www.eia.gov/rss/todayinenergy.xml"), ("News", "https://news.google.com/rss/search?q=crude+oil+OR+opec+OR+cushing&hl=en-US&gl=US&ceid=US:en")]:
            try:
                root = ET_.fromstring(requests.get(url, headers=UA, timeout=30).content)
                for it in root.iter("item"):
                    try: ts = parsedate_to_datetime(it.findtext("pubDate")).timestamp()
                    except Exception: ts = 0
                    out.append(dict(q=quelle, titel=(it.findtext("title") or "").strip(), link=it.findtext("link"), ts=ts))
            except Exception: pass
        Q["news"], Q["news_zeit"] = sorted(out, key=lambda n: -n["ts"])[:60], time.time()
        time.sleep(600)


# --- Markt-Terminal (terminal.html): breites Universum, Yahoo ~15 min verzögert, Krypto live ---
MARKT = ["ES=F","NQ=F","RTY=F","YM=F","DX-Y.NYB","GC=F","SI=F","HG=F","PL=F","CL=F","BZ=F","NG=F","ZC=F","ZW=F","ZS=F","KC=F",
 "BTC-USD","ETH-USD","SOL-USD","^GSPC","^IXIC","^NDX","^RUT","^DJI","^VIX","^GDAXI","^FTSE","^FCHI","^STOXX50E","FTSEMIB.MI","^N225","^HSI","000001.SS","^KS11","^AXJO","^BVSP","^MXX","^GSPTSE","^BSESN","IMOEX.ME",
 "^IRX","^FVX","^VIX9D","^VIX3M","^VIX6M","^VVIX","^SKEW","^MOVE","^OVX","^GVZ","^TNX","^TYX","ZN=F","ZB=F","ZF=F","ZT=F","EURUSD=X","GBPUSD=X","USDJPY=X","USDCHF=X","AUDUSD=X","USDCAD=X","USDCNY=X","USDMXN=X","USDBRL=X","USDTRY=X","USDZAR=X","USDINR=X",
 "NVDA","AAPL","MSFT","AMZN","GOOGL","META","AVGO","TSLA","BRK-B","JPM","LLY","V","UNH","XOM","MA","COST","JNJ","HD","PG","WMT","NFLX","ORCL","BAC","CRM","ABBV","CVX","KO","MRK","AMD","PEP",
 "TMO","CSCO","ADBE","WFC","MCD","IBM","GE","CAT","GS","MS","INTU","QCOM","TXN","AMAT","MU","INTC","PLTR","UBER","PFE","COIN","MSTR","SPOT","HIMS","IREN","NEE","DUK","SO","LIN","SHW","PLD","AMT","T","VZ","DIS","CMCSA","RTX","HON","UNP","BA","NKE","SBUX","MDT","ISRG","BX",
 "SAP","ASML","NVO","TSM","TM","SHEL","AZN","HSBC","BABA","SONY","RY","UL","TTE","BHP","RIO","MUFG","SAN","SIE.DE","ALV.DE","DTE.DE","MC.PA","OR.PA","NESN.SW","ROG.SW","NOVN.SW","7203.T","6758.T","0700.HK","9988.HK","005930.KS","RELIANCE.NS","VALE","PBR","SHOP","BIDU","JD","PDD","NIO"]
M = {"q": {}, "zeit": None, "eco": [], "eco_zeit": None, "hist": {}}
CACHE = DATA / "markt_cache.json"
try: M.update({k: v for k, v in json.loads(CACHE.read_text(encoding="utf-8")).items() if k in ("q", "zeit", "eco", "eco_zeit")})
except Exception: pass
def markt_eins(y):
    try:
        m = requests.get(f"https://query1.finance.yahoo.com/v8/finance/chart/{y}?range=1d&interval=5m", headers=UA, timeout=20).json()["chart"]["result"][0]
        me, q = m["meta"], m["indicators"]["quote"][0]
        ts = m.get("timestamp") or []
        pts = [[t, round(c, 4)] for t, c in zip(ts, q.get("close") or []) if c is not None]
        vol = sum(v for v in (q.get("volume") or []) if v) or me.get("regularMarketVolume") or 0
        return y, dict(last=me.get("regularMarketPrice"), prev=me.get("chartPreviousClose") or me.get("previousClose"), name=me.get("shortName") or me.get("longName") or y,
                       zeit=me.get("regularMarketTime"), hi=me.get("regularMarketDayHigh"), lo=me.get("regularMarketDayLow"), h52=me.get("fiftyTwoWeekHigh"), l52=me.get("fiftyTwoWeekLow"),
                       vol=vol, cur=me.get("currency"), ex=me.get("exchangeName"), pts=pts)
    except Exception: return y, None
def markt_schleife():
    from concurrent.futures import ThreadPoolExecutor
    while True:
        with ThreadPoolExecutor(16) as ex:
            for y, d in ex.map(markt_eins, MARKT):
                if d: M["q"][y] = d
        M["zeit"] = time.time()
        try: CACHE.write_text(json.dumps({k: M[k] for k in ("q", "zeit", "eco", "eco_zeit")}), encoding="utf-8")
        except Exception: pass
        if not M["eco"] or not M["eco_zeit"] or time.time() - M["eco_zeit"] > 3600:
            if time.time() - M.get("eco_versuch", 0) > 600:
                M["eco_versuch"] = time.time()
                try:
                    e = requests.get("https://nfs.faireconomy.media/ff_calendar_thisweek.json", headers=UA, timeout=20).json()
                    if isinstance(e, list) and e: M["eco"], M["eco_zeit"] = e, time.time()
                except Exception: pass
        time.sleep(45)
def markt_news():
    import xml.etree.ElementTree as ET_
    from email.utils import parsedate_to_datetime
    out = []
    for quelle, url in [("MKT", "https://news.google.com/rss/search?q=stocks+OR+futures+OR+fed+OR+treasury+yields+when:1d&hl=en-US&gl=US&ceid=US:en"),
                        ("CNBC", "https://www.cnbc.com/id/100003114/device/rss/rss.html"), ("YHO", "https://finance.yahoo.com/news/rssindex")]:
        try:
            root = ET_.fromstring(requests.get(url, headers=UA, timeout=20).content)
            for it in root.iter("item"):
                try: ts = parsedate_to_datetime(it.findtext("pubDate")).timestamp()
                except Exception: ts = 0
                out.append(dict(q=quelle, titel=(it.findtext("title") or "").strip(), link=it.findtext("link"), ts=ts))
        except Exception: pass
    return sorted(out, key=lambda n: -n["ts"])[:80]
def markt_hist(y, rg="15y", iv="1mo"):
    k = (y, rg, iv)
    if k in M["hist"] and time.time() - M["hist"][k][0] < (86400 if iv == "1mo" else 600): return M["hist"][k][1]
    try:
        r = requests.get(f"https://query1.finance.yahoo.com/v8/finance/chart/{y}?range={rg}&interval={iv}", headers=UA, timeout=20).json()["chart"]["result"][0]
        q = r["indicators"]["quote"][0]
        d = [[t, c, v or 0] for t, c, v in zip(r["timestamp"], q["close"], q.get("volume") or [0] * len(q["close"])) if c is not None]
    except Exception: d = []
    M["hist"][k] = (time.time(), d); return d
MN = {"zeit": 0, "news": []}
def mnews_schleife():
    while True:
        try: MN["news"], MN["zeit"] = markt_news(), time.time()
        except Exception: pass
        time.sleep(300)

# --- Zusatzdaten (alle gratis, ohne Key), on demand mit Cache ---
X = {}
def gecacht(k, ttl, fn):
    if k in X and time.time() - X[k][0] < ttl: return X[k][1]
    try: v = fn()
    except Exception as e: v = X[k][1] if k in X else {"fehler": str(e)}
    else: X[k] = (time.time(), v)
    return v
def cot(code):  # CFTC Legacy Futures-only, Socrata
    u = f"https://publicreporting.cftc.gov/resource/6dca-aqww.json?$where=cftc_contract_market_code='{code}'&$order=report_date_as_yyyy_mm_dd DESC&$limit=104"
    f = CACHE.parent / f"cot_{code}.json"
    for versuch in range(3):
        try:
            out = [dict(d=r["report_date_as_yyyy_mm_dd"][:10], oi=int(r["open_interest_all"]), ncl=int(r["noncomm_positions_long_all"]), ncs=int(r["noncomm_positions_short_all"]),
                        cl=int(r["comm_positions_long_all"]), cs=int(r["comm_positions_short_all"]), nrl=int(r["nonrept_positions_long_all"]), nrs=int(r["nonrept_positions_short_all"]))
                   for r in requests.get(u, headers=UA, timeout=30).json()]
            if out:
                try: f.write_text(json.dumps(out), encoding="utf-8")
                except Exception: pass
                return out
        except Exception: time.sleep(2)
    if f.exists(): return json.loads(f.read_text(encoding="utf-8"))
    raise RuntimeError("CFTC nicht erreichbar")
def fut_kurve(root, ex):
    MON = "HMUZ" if root in ("NQ", "ES", "RTY", "YM", "ZN", "ZB") else "FGHJKMNQUVXZ"
    heute = datetime.now(); out = []
    for j in range(0, 30):
        y, m = heute.year + (heute.month - 1 + j) // 12, (heute.month - 1 + j) % 12 + 1
        c = "FGHJKMNQUVXZ"[m - 1]
        if c not in MON: continue
        y2 = f"{root}{c}{str(y)[2:]}.{ex}"
        _, d = markt_eins(y2)
        if d and d["last"]: out.append(dict(s=y2, m=f"{y}-{m:02d}", last=d["last"], prev=d["prev"], vol=d["vol"]))
        if len(out) >= 8: break
    return out
def earnings(tage=7):
    from datetime import timedelta
    out = []
    for i in range(tage):
        t = (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d")
        try: rows = requests.get(f"https://api.nasdaq.com/api/calendar/earnings?date={t}", headers={**UA, "Accept": "application/json"}, timeout=20).json()["data"]["rows"] or []
        except Exception: rows = []
        for r in rows: out.append(dict(datum=t, s=r["symbol"], name=r["name"], zeit=r.get("time", ""), cap=r.get("marketCap", ""), eps=r.get("epsForecast", ""), n=r.get("noOfEsts", ""), ly=r.get("lastYearEPS", "")))
    return out
def ecb(key, n=2):
    t = requests.get(f"https://data-api.ecb.europa.eu/service/data/{key}?lastNObservations={n}&format=csvdata", headers=UA, timeout=20).text.splitlines()
    import csv as _c; r = list(_c.DictReader(t)); return [(x["TIME_PERIOD"], float(x["OBS_VALUE"])) for x in r if x.get("OBS_VALUE")]
def bonds():
    kurve = {}
    for t in ["3M", "1Y", "2Y", "5Y", "10Y", "30Y"]:
        try: kurve[t] = ecb(f"YC/B.U2.EUR.4F.G_N_A.SV_C_YM.SR_{t}")
        except Exception: pass
    laender = {}
    for c, n in [("DE", "Germany"), ("FR", "France"), ("IT", "Italy"), ("ES", "Spain"), ("NL", "Netherlands"), ("BE", "Belgium"), ("AT", "Austria"), ("PT", "Portugal"), ("IE", "Ireland"), ("GR", "Greece"), ("FI", "Finland")]:
        try: laender[n] = ecb(f"IRS/M.{c}.L.L40.CI.0000.EUR.N.Z")
        except Exception: pass
    return dict(kurve=kurve, laender=laender)
PARTNER = {}
def comtrade(rep):
    if not PARTNER:
        for r in requests.get("https://comtradeapi.un.org/files/v1/app/reference/partnerAreas.json", headers=UA, timeout=30).json()["results"]: PARTNER[r["PartnerCode"]] = r["PartnerDesc"]
    for jahr in (datetime.now().year - 1, datetime.now().year - 2, datetime.now().year - 3):
        d = requests.get(f"https://comtradeapi.un.org/public/v1/preview/C/A/HS?reporterCode={rep}&period={jahr}&flowCode=X,M&cmdCode=TOTAL", headers=UA, timeout=30).json().get("data") or []
        if len(d) > 20: break
    x, m = {}, {}
    for r in d:
        if r["partnerCode"] in (0,) or r.get("partner2Code") not in (0, None) or r.get("motCode") not in (0, None) or r.get("customsCode") not in ("C00", None): continue
        (x if r["flowCode"] == "X" else m)[r["partnerCode"]] = (x if r["flowCode"] == "X" else m).get(r["partnerCode"], 0) + r["primaryValue"]
    rows = [dict(p=PARTNER.get(k, str(k)), x=x.get(k, 0) / 1e9, m=m.get(k, 0) / 1e9) for k in set(x) | set(m)]
    rows = [r for r in rows if not any(w in r["p"] for w in ("Areas", "nes", "World", "Bunkers", "Free Zones"))]
    for r in rows: r["saldo"] = r["x"] - r["m"]
    return dict(jahr=jahr, rows=sorted(rows, key=lambda r: -(r["x"] + r["m"]))[:28])
def ycrv():
    import csv, io
    rows = []
    for y in (datetime.now().year - 2, datetime.now().year - 1, datetime.now().year):
        try:
            t = requests.get(f"https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/{y}/all?type=daily_treasury_yield_curve&field_tdr_date_value={y}&page&_format=csv", headers=UA, timeout=40).text
            rows += list(csv.reader(io.StringIO(t)))[1:]
        except Exception: pass
    ten = ["1 Mo", "2 Mo", "3 Mo", "4 Mo", "6 Mo", "1 Yr", "2 Yr", "3 Yr", "5 Yr", "7 Yr", "10 Yr", "20 Yr", "30 Yr"]
    hdr = ["Date", "1 Mo", "1.5 Month", "2 Mo", "3 Mo", "4 Mo", "6 Mo", "1 Yr", "2 Yr", "3 Yr", "5 Yr", "7 Yr", "10 Yr", "20 Yr", "30 Yr"]
    out = {}
    for r in rows:
        if len(r) != len(hdr): continue
        m, d, y = r[0].split("/"); k = f"{y}-{m}-{d}"
        out[k] = [float(r[hdr.index(t)]) if r[hdr.index(t)] not in ("", "N/A") else None for t in ten]
    ks = sorted(out)
    return dict(ten=["1M", "2M", "3M", "4M", "6M", "1Y", "2Y", "3Y", "5Y", "7Y", "10Y", "20Y", "30Y"], yrs=[1/12, 2/12, .25, 4/12, .5, 1, 2, 3, 5, 7, 10, 20, 30], d=[[k, out[k]] for k in ks])
def optchain(sym):
    sym = sym.upper(); ac = "etf" if sym in ("SPY", "QQQ", "IWM", "GLD", "SLV", "USO", "TLT", "DIA", "XLE", "XLF", "SMH", "UNG", "HYG", "EEM") else "stocks"
    j = requests.get(f"https://api.nasdaq.com/api/quote/{sym}/option-chain?assetclass={ac}&limit=10000&fromdate=all&todate=undefined&excode=oprac&callput=callput&money=all&type=all", headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"}, timeout=40).json()["data"]
    import re
    spot = float(re.search(r"\$([\d,.]+)", j["lastTrade"]).group(1).replace(",", ""))
    num = lambda v: None if v in (None, "--", "") else float(str(v).replace(",", ""))
    ex = {}; cur = None
    for r in j["table"]["rows"]:
        if r.get("expirygroup"): cur = datetime.strptime(r["expirygroup"], "%B %d, %Y").strftime("%Y-%m-%d"); ex[cur] = []; continue
        if cur and r.get("strike"): ex[cur].append([num(r["strike"]), num(r["c_Bid"]), num(r["c_Ask"]), num(r["p_Bid"]), num(r["p_Ask"]), num(r["c_Openinterest"]) or 0, num(r["p_Openinterest"]) or 0])
    return dict(s=sym, spot=spot, asof=j["lastTrade"], ex=[[k, sorted(v)] for k, v in sorted(ex.items()) if len(v) >= 8])
def korrel(syms):
    out = {}
    for s in syms: out[s] = markt_hist(s, "6mo", "1d")
    return out


SECUA = {"User-Agent": "LaunchpadTerminal research contact@example.com", "Accept-Encoding": "gzip, deflate"}
CIKS = {}
FA_TAGS = [("Revenue", ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax", "SalesRevenueNet"], "USD"),
           ("Cost of Revenue", ["CostOfRevenue", "CostOfGoodsAndServicesSold"], "USD"),
           ("Gross Profit", ["GrossProfit"], "USD"),
           ("R&D Expenses", ["ResearchAndDevelopmentExpense"], "USD"),
           ("SG&A", ["SellingGeneralAndAdministrativeExpense"], "USD"),
           ("Operating Income", ["OperatingIncomeLoss"], "USD"),
           ("Net Income", ["NetIncomeLoss"], "USD"),
           ("Diluted EPS", ["EarningsPerShareDiluted"], "USD/shares"),
           ("Operating Cash Flow", ["NetCashProvidedByUsedInOperatingActivities"], "USD"),
           ("CapEx", ["PaymentsToAcquirePropertyPlantAndEquipment", "PaymentsToAcquireProductiveAssets"], "USD"),
           ("Cash & Equivalents", ["CashAndCashEquivalentsAtCarryingValue"], "USD"),
           ("Total Assets", ["Assets"], "USD"),
           ("Total Liabilities", ["Liabilities"], "USD"),
           ("Shareholders Equity", ["StockholdersEquity"], "USD"),
           ("Long-Term Debt", ["LongTermDebtNoncurrent", "LongTermDebt"], "USD"),
           ("Shares Outstanding", ["CommonStockSharesOutstanding"], "shares")]
def fa(tk):
    from datetime import date
    if not CIKS:
        for v in requests.get("https://www.sec.gov/files/company_tickers.json", headers=SECUA, timeout=30).json().values(): CIKS[v["ticker"]] = v["cik_str"]
    cik = CIKS.get(tk.upper().replace(".", "-"))
    if not cik: return {"fehler": "kein SEC-Filer (nur US-Firmen)"}
    d = requests.get(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik:010d}.json", headers=SECUA, timeout=40).json()
    g = d["facts"].get("us-gaap", {}); rows = []; jahre = set()
    for name, tags, unit in FA_TAGS:
        best = {}
        for t in tags:
            for e in g.get(t, {}).get("units", {}).get(unit, []):
                if e.get("form") not in ("10-K", "20-F", "10-K/A"): continue
                if "start" in e:
                    try:
                        if not 330 < (date.fromisoformat(e["end"]) - date.fromisoformat(e["start"])).days < 400: continue
                    except Exception: continue
                fy = e["end"][:4] if e["end"][5:7] > "03" else str(int(e["end"][:4]) - 1)
                k = e["end"]
                if k not in best or e.get("filed", "") > best[k][1]: best[k] = (e["val"], e.get("filed", ""))
            if best: break
        v = {k: x[0] for k, x in best.items()}
        rows.append([name, v]); jahre |= set(v)
    ends = sorted(jahre)[-8:]
    return {"name": d.get("entityName"), "cik": cik, "ends": ends, "rows": [[n, [v.get(e) for e in ends]] for n, v in rows]}

class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        if not self.path.startswith('/tex/') and not self.path.startswith('/lib/'): self.send_header('Cache-Control', 'no-cache, no-store')
        super().end_headers()
    def __init__(self, *a, **k): super().__init__(*a, directory=str(HIER), **k)
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith("/api/x/"):
            from urllib.parse import urlparse, parse_qs
            u = urlparse(self.path); a = parse_qs(u.query); g = lambda n, d: a.get(n, [d])[0]; w = u.path[7:]
            if w == "cot": o = gecacht("cot" + g("c", "209742"), 3600 * 6, lambda: cot(g("c", "209742")))
            elif w == "kurve": o = gecacht("k" + g("r", "NQ"), 300, lambda: fut_kurve(g("r", "NQ"), g("e", "CME")))
            elif w == "earn": o = gecacht("earn", 3600 * 3, earnings)
            elif w == "bonds": o = gecacht("bonds", 3600 * 3, bonds)
            elif w == "trade": o = gecacht("tr" + g("r", "156"), 86400 * 7, lambda: comtrade(g("r", "156")))
            elif w == "korrel": o = gecacht("ko" + g("s", ""), 3600, lambda: korrel(g("s", "NQ=F").split(",")))
            elif w == "fa": o = gecacht("fa" + g("s", "NVDA"), 86400, lambda: fa(g("s", "NVDA")))
            elif w == "ycrv": o = gecacht("ycrv", 3600 * 3, ycrv)
            elif w == "opt": o = gecacht("opt" + g("s", "SPY"), 900, lambda: optchain(g("s", "SPY")))
            elif w == "countries": o = gecacht("countries", 86400 * 30, lambda: requests.get("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json", timeout=30).json())
            elif w == "land": o = gecacht("land", 86400 * 30, lambda: requests.get("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json", timeout=30).json())
            else: o = {}
            body = json.dumps(o, ensure_ascii=False).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(body); return
        if self.path.startswith("/api/markt") or self.path.startswith("/api/mnews") or self.path.startswith("/api/hist"):
            from urllib.parse import urlparse, parse_qs
            if "markt" in self.path: o = {"q": M["q"], "zeit": M["zeit"], "eco": M["eco"]}
            elif "mnews" in self.path:
                pass
                o = {"news": MN["news"], "zeit": MN["zeit"]}
            else:
                a = parse_qs(urlparse(self.path).query); g = lambda n, d: a.get(n, [d])[0]
                o = {"d": markt_hist(g("s", "NQ=F"), g("r", "15y"), g("i", "1mo"))}
            body = json.dumps(o, ensure_ascii=False).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(body); return
        if self.path.startswith("/api/kurse") or self.path.startswith("/api/news"):
            body = json.dumps({"kurse": Q["kurse"], "zeit": Q["zeit"]} if "kurse" in self.path else {"news": Q["news"], "zeit": Q["news_zeit"]}, ensure_ascii=False).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Cache-Control", "no-store"); self.end_headers(); self.wfile.write(body); return
        if self.path.startswith("/api/live"):
            body = json.dumps(dict(jets=[], tanker=[], zonen=[], ais_status="off", jets_bekannt=0, schiffe_gesamt=0)).encode()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.end_headers(); self.wfile.write(body); return
        super().do_GET()

def monitore():
    u = ctypes.windll.user32
    try: ctypes.windll.shcore.SetProcessDpiAwareness(2)
    except Exception: u.SetProcessDPIAware()
    class MI(ctypes.Structure): _fields_ = [("cbSize", wintypes.DWORD), ("rcMonitor", wintypes.RECT), ("rcWork", wintypes.RECT), ("dwFlags", wintypes.DWORD)]
    out = []
    CB = ctypes.WINFUNCTYPE(ctypes.c_int, wintypes.HMONITOR, wintypes.HDC, ctypes.POINTER(wintypes.RECT), wintypes.LPARAM)
    def cb(hm, dc, r, l):
        mi = MI(); mi.cbSize = ctypes.sizeof(MI); u.GetMonitorInfoW(hm, ctypes.byref(mi)); w = mi.rcWork
        out.append(dict(x=w.left, y=w.top, w=w.right - w.left, h=w.bottom - w.top, prim=bool(mi.dwFlags & 1))); return 1
    u.EnumDisplayMonitors(None, None, CB(cb), 0)
    return out

def edge_pfad():
    for p in [os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"), os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
              os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe")]:
        if os.path.exists(p): return p

def port_frei(p):
    with socket.socket() as s:
        try: s.bind(("127.0.0.1", p)); return True
        except OSError: return False

def main():
    port = 8777
    eigener = port_frei(port)
    if eigener:
        for t in (markt_schleife, mnews_schleife, kurse_schleife, news_schleife): threading.Thread(target=t, daemon=True).start()
        srv = ThreadingHTTPServer(("127.0.0.1", port), H)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://localhost:{port}/"
    edge, mons = edge_pfad(), monitore()
    if not edge:
        webbrowser.open(base + "terminal.html?screen=main")
        while True: time.sleep(3600)
    prim = next((m for m in mons if m["prim"]), mons[0])
    hoch = [m for m in mons if not m["prim"] and m["h"] > m["w"]]
    rest = sorted([m for m in mons if not m["prim"] and m not in hoch], key=lambda m: m["w"] * m["h"])
    fenster = [(prim, "main", "terminal.html?screen=main", False)]
    procs = []
    for m, name, url, kiosk in fenster:
        prof = DATA / "edge" / name
        args = [edge, f"--user-data-dir={prof}", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-sync",
                f"--window-position={m['x']},{m['y']}", f"--window-size={m['w']},{m['h']}"]
        args += ["--kiosk", base + url, "--edge-kiosk-type=fullscreen"] if kiosk else [f"--app={base + url}", "--start-maximized"]
        procs.append(subprocess.Popen(args))
    def offen():
        u = ctypes.windll.user32; n = [0]
        CB = ctypes.WINFUNCTYPE(ctypes.c_bool, wintypes.HWND, wintypes.LPARAM)
        def cb(hw, l):
            if u.IsWindowVisible(hw):
                b = ctypes.create_unicode_buffer(256); u.GetWindowTextW(hw, b, 256)
                if b.value.startswith("Launchpad"): n[0] += 1
            return True
        u.EnumWindows(CB(cb), 0); return n[0]
    time.sleep(30)
    leer = 0
    while leer < 3:
        time.sleep(3); leer = 0 if offen() else leer + 1

if __name__ == "__main__":
    main()
