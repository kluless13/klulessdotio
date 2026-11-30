"""Render every Curve blocks chart from live.json + the FRED cache. Dense series use one <path>."""
import json, math, os, csv
from datetime import date, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "live_svg")
os.makedirs(OUT, exist_ok=True)
L = json.load(open(os.path.join(HERE, "live.json")))
INK, MUTED, GRID = "#101A2E", "#101A2E8C", "#101A2E14"
FRONT, BELLY, LONG = "#D9612A", "#2F8A63", "#3B4FC4"
MONO = "Geist Mono"
TEN = [(1/12, "1M"), (0.25, "3M"), (0.5, "6M"), (1, "1Y"), (2, "2Y"), (3, "3Y"), (5, "5Y"), (7, "7Y"), (10, "10Y"), (20, "20Y"), (30, "30Y")]
TM = {lab: t for t, lab in TEN}


def series(sid, start):
    rows = csv.reader(open(os.path.join(HERE, "fred", f"{sid}_full.csv")))
    return [(d, float(v)) for d, v in rows if v not in ("", ".") and not d.startswith("obs") and d >= start]


def save(name, parts):
    open(os.path.join(OUT, name + ".svg"), "w").write("".join(parts))


def head(w, h):
    return [f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">']


def grid(o, L_, pw, Y, ticks, fmt, right=True, x_text=None):
    for v in ticks:
        o.append(f'<line x1="{L_}" x2="{L_+pw}" y1="{Y(v):.1f}" y2="{Y(v):.1f}" stroke="{INK}" stroke-opacity="{0.35 if v == 0 else 0.08}"/>')
        xt = x_text if x_text is not None else L_ + pw + 10
        o.append(f'<text x="{xt}" y="{Y(v)+4:.1f}" font-family="{MONO}" font-size="12" fill="{MUTED}">{fmt(v)}</text>')


def path_of(pts):
    return "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)


# ---------------- spot curve helpers ----------------
def spot_lin(c, t):
    for (a, la), (b, lb) in zip(TEN, TEN[1:]):
        if a <= t <= b:
            return (c[la] + (c[lb] - c[la]) * (t - a) / (b - a)) / 100
    return c["30Y"] / 100 if t > 30 else c["1M"] / 100


def pchip(c):
    x = [t for t, _ in TEN]; y = [c[l] for _, l in TEN]
    n = len(x); h = [x[i+1]-x[i] for i in range(n-1)]; d = [(y[i+1]-y[i])/h[i] for i in range(n-1)]
    m = [d[0]] + [0.0]*(n-2) + [d[-1]]
    for i in range(1, n-1):
        if d[i-1]*d[i] > 0:
            w1, w2 = 2*h[i]+h[i-1], h[i]+2*h[i-1]
            m[i] = (w1+w2)/(w1/d[i-1]+w2/d[i])
    def f(t):
        if t <= x[0]: return y[0]/100
        for i in range(n-1):
            if x[i] <= t <= x[i+1]:
                hh = h[i]; s = (t-x[i])/hh
                return ((2*s**3-3*s**2+1)*y[i] + (s**3-2*s**2+s)*hh*m[i] + (-2*s**3+3*s**2)*y[i+1] + (s**3-s**2)*hh*m[i+1])/100
        return y[-1]/100
    return f


def fwd(sp, a, b):
    return sp(b)*100 if a == 0 else (((1+sp(b))**b/(1+sp(a))**a)**(1/(b-a))-1)*100


def seg(b):
    return FRONT if b <= 2 + 1e-9 else (BELLY if b <= 10 + 1e-9 else LONG)


def nm(a, b):
    f = lambda x: f"{round(x*12)}M" if x < 1 else f"{x:g}Y"
    return f(b) if a == 0 else f"{f(a)}{f(b-a)}"


def blocks_chart(name, cuts, smooth=False, labels=True, selected=None, ghost=True, ylo=3.8, yhi=5.8, mark=None):
    now, then = L["now"], L["then"]
    sp = pchip(now) if smooth else (lambda t: spot_lin(now, t))
    spt = pchip(then) if smooth else (lambda t: spot_lin(then, t))
    W, H = 860, 400; Lf, R, T, B = 8, 64, 36, 40
    pw, ph = W-Lf-R, H-T-B
    X = lambda t: Lf + pw*math.sqrt(t/30); Y = lambda r: T + ph*(1-(r-ylo)/(yhi-ylo))
    o = head(W, H)
    grid(o, Lf, pw, Y, [round(ylo + 0.4*i, 2) for i in range(int((yhi-ylo)/0.4)+1)], lambda v: f"{v:.2f}%")
    edges = [0] + cuts
    out = []
    for a, b in zip(edges, edges[1:]):
        f = fwd(sp, a, b); out.append((nm(a, b), f, a, b))
        x0, x1 = X(a)+1, X(b)-1; y = Y(f); col = seg(b); sel = selected == nm(a, b)
        r = min(4, (x1-x0)/2)
        o.append(f'<path d="M{x0:.1f},{Y(ylo):.1f} V{y+r:.1f} Q{x0:.1f},{y:.1f} {x0+r:.1f},{y:.1f} H{x1-r:.1f} Q{x1:.1f},{y:.1f} {x1:.1f},{y+r:.1f} V{Y(ylo):.1f} Z" fill="{col}" fill-opacity="{0.24 if sel else 0.10}"/>')
        o.append(f'<line x1="{x0:.1f}" x2="{x1:.1f}" y1="{y:.1f}" y2="{y:.1f}" stroke="{col}" stroke-width="{3 if sel else 2}" stroke-linecap="round"/>')
        if ghost and labels:
            ft = fwd(spt, a, b)
            o.append(f'<line x1="{x0+2:.1f}" x2="{x1-2:.1f}" y1="{Y(ft):.1f}" y2="{Y(ft):.1f}" stroke="{col}" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="4 3"/>')
        if labels and x1-x0 > 40:
            cx = (x0+x1)/2
            o.append(f'<text x="{cx:.1f}" y="{y-24:.1f}" text-anchor="middle" font-family="Instrument Sans" font-weight="600" font-size="12" fill="{INK}">{nm(a, b)}</text>')
            o.append(f'<text x="{cx:.1f}" y="{y-9:.1f}" text-anchor="middle" font-family="{MONO}" font-size="12" fill="{INK}">{f:.2f}%</text>')
    if mark:
        o.append(f'<line x1="{X(mark):.1f}" x2="{X(mark):.1f}" y1="{T+60}" y2="{Y(ylo):.1f}" stroke="{INK}" stroke-width="1.5" stroke-dasharray="4 3"/>')
    if ghost:
        o.append(f'<path d="{path_of([(X(t), Y(then[l])) for t, l in TEN])}" fill="none" stroke="{INK}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="4 4"/>')
    o.append(f'<path d="{path_of([(X(t), Y(now[l])) for t, l in TEN])}" fill="none" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>')
    for t, l in TEN:
        o.append(f'<circle cx="{X(t):.1f}" cy="{Y(now[l]):.1f}" r="4" fill="{INK}" stroke="#FFFFFF" stroke-width="2"/>')
    for t, l in TEN:
        if l in ("3M", "6M"): continue
        bold = ' font-weight="700"' if mark and abs(t-mark) < 1e-9 else ""
        o.append(f'<text x="{X(t):.1f}" y="{H-12}" text-anchor="middle" font-family="{MONO}" font-size="12"{bold} fill="{INK if bold else MUTED}">{l}</text>')
    o.append("</svg>")
    save(name, o)
    return out


res = {}
res["classic"] = blocks_chart("blocks_classic", [1, 2, 5, 10, 30], selected="5Y5Y")
res["cut"] = blocks_chart("blocks_cut", [1, 2, 5, 7, 10, 30], selected="5Y2Y", ghost=False, mark=7)
res["tenor"] = blocks_chart("blocks_tenor", [t for t, _ in TEN], labels=False, ghost=False)
res["yearly"] = blocks_chart("blocks_yearly", list(range(1, 31)), smooth=True, labels=False, ghost=False, yhi=6.2)

# ---------------- front: 2Y vs Fed, YTD ----------------
def front():
    s2 = series("DGS2", "2026-01-01"); up = dict(series("DFEDTARU", "2026-01-01")); lo = dict(series("DFEDTARL", "2026-01-01"))
    W, H = 760, 300; Lf, R, T, B = 8, 60, 24, 34; pw, ph = W-Lf-R, H-T-B
    d0 = date(2026, 1, 1); d1 = date.fromisoformat(L["today"]); span = (d1-d0).days
    X = lambda d: Lf + pw*(date.fromisoformat(d)-d0).days/span
    ylo, yhi = 3.25, 5.0; Y = lambda v: T + ph*(1-(v-ylo)/(yhi-ylo))
    o = head(W, H); grid(o, Lf, pw, Y, [3.5, 4.0, 4.5, 5.0], lambda v: f"{v:.2f}%")
    # fed band as one path of steps
    days = sorted(k for k in up if k <= L["today"])
    def steps(sr, ds):
        pts, prev = [], None
        for d in ds:
            if prev is not None and sr[d] != prev:
                pts.append((X(d), Y(prev)))
            if prev is None or sr[d] != prev:
                pts.append((X(d), Y(sr[d])))
            prev = sr[d]
        pts.append((X(ds[-1]), Y(prev)))
        return pts
    top = steps(up, days); bot = list(reversed(steps(lo, days)))
    o.append(f'<path d="{path_of(top + bot)} Z" fill="{INK}" fill-opacity="0.08"/>')
    # annotations come from data: the window's 2Y low and every Fed move inside the window
    from dynamic import fed_moves, fomc_decision_days
    low_d, low_v = min(s2, key=lambda x: x[1])
    meets = fomc_decision_days(open(os.path.join(HERE, "fomc.html")).read()) if os.path.exists(os.path.join(HERE, "fomc.html")) else None
    events = [(low_d, f"{date.fromisoformat(low_d):%-d %b} · 2Y low {low_v:.2f}%", "start", 6, T + 12)]
    for mv in fed_moves("2026-01-01", meets):
        if mv.day <= L["today"]:
            events.append((mv.day, f"{date.fromisoformat(mv.day):%-d %b} · Fed {mv.bp:+d}bp", "end", -6, 182))
    for d, lab, anchor, dx, y in events:
        o.append(f'<line x1="{X(d):.1f}" x2="{X(d):.1f}" y1="{T}" y2="{T+ph}" stroke="{INK}" stroke-opacity="0.4" stroke-dasharray="3 4"/>')
        o.append(f'<text x="{X(d)+dx:.1f}" y="{y}" text-anchor="{anchor}" font-family="Instrument Sans" font-size="12" fill="{INK}">{lab}</text>')
    o.append(f'<path d="{path_of([(X(d), Y(v)) for d, v in s2])}" fill="none" stroke="{FRONT}" stroke-width="2" stroke-linejoin="round"/>')
    o.append(f'<circle cx="{X(s2[-1][0]):.1f}" cy="{Y(s2[-1][1]):.1f}" r="4.5" fill="{FRONT}" stroke="#fff" stroke-width="2"/>')
    o.append(f'<text x="300" y="{Y(3.6)+4:.1f}" font-family="Instrument Sans" font-size="12" fill="{MUTED}">Fed target range</text>')
    for m, lab in [(1, "Jan"), (3, "Mar"), (5, "May"), (7, "Jul"), (9, "Sep"), (11, "Nov")]:
        o.append(f'<text x="{X(f"2026-{m:02d}-01"):.1f}" y="{H-10}" font-family="{MONO}" font-size="12" fill="{MUTED}">{lab}</text>')
    o.append("</svg>"); save("front", o)
front()

# ---------------- bill minus SOFR, 6 months ----------------
def spread():
    start = (date.fromisoformat(L["today"]) - timedelta(days=183)).isoformat()
    b = dict(series("DGS1MO", start)); s = dict(series("SOFR", start))
    pts = [(d, (b[d]-s[d])*100) for d in sorted(b) if d in s]
    W, H = 380, 150; Lf, R, T, B = 4, 44, 12, 24; pw, ph = W-Lf-R, H-T-B
    vals = [v for _, v in pts]; ylo = min(-10, math.floor(min(vals)/10)*10); yhi = max(40, math.ceil(max(vals)/10)*10)
    X = lambda i: Lf + pw*i/(len(pts)-1); Y = lambda v: T + ph*(1-(v-ylo)/(yhi-ylo))
    o = head(W, H); grid(o, Lf, pw, Y, [0, 20, 40], lambda v: f"{v:+d}" if v else "0")
    line = [(X(i), Y(v)) for i, (_, v) in enumerate(pts)]
    o.append(f'<path d="{path_of([(line[0][0], Y(0))] + line + [(line[-1][0], Y(0))])} Z" fill="{FRONT}" fill-opacity="0.12"/>')
    o.append(f'<path d="{path_of(line)}" fill="none" stroke="{FRONT}" stroke-width="2"/>')
    o.append(f'<circle cx="{line[-1][0]:.1f}" cy="{line[-1][1]:.1f}" r="4" fill="{FRONT}" stroke="#fff" stroke-width="2"/>')
    first = date.fromisoformat(pts[0][0]).strftime("%b"); mid = date.fromisoformat(pts[len(pts)//2][0]).strftime("%b")
    o.append(f'<text x="{Lf}" y="{H-6}" font-family="{MONO}" font-size="12" fill="{MUTED}">{first}</text>')
    o.append(f'<text x="{X(len(pts)//2):.1f}" y="{H-6}" font-family="{MONO}" font-size="12" fill="{MUTED}">{mid}</text>')
    o.append(f'<text x="{line[-1][0]:.1f}" y="{H-6}" text-anchor="end" font-family="{MONO}" font-size="12" fill="{MUTED}">Nov</text>')
    o.append("</svg>"); save("spread", o)
    return pts[-1][1]
print("spread now", spread())

# ---------------- curve move ----------------
def move():
    ch = L["move"]["changes"]; labs = [l for _, l in TEN]
    W, H = 760, 280; Lf, R, T, B = 40, 8, 24, 52; pw, ph = W-Lf-R, H-T-B
    vals = list(ch.values()); ylo = min(0, math.floor(min(vals)/25)*25); yhi = max(25, math.ceil(max(vals)/25)*25)
    Y = lambda v: T + ph*(1-(v-ylo)/(yhi-ylo)); slot = pw/len(labs); bw = 26
    o = head(W, H); grid(o, Lf, pw, Y, list(range(int(ylo), int(yhi)+1, 25)), lambda v: f"{v:+d}" if v else "0", x_text=None)
    o = [x.replace(f'x="{Lf+pw+10}"', f'x="{Lf-8}" text-anchor="end"') for x in o]
    for i, l in enumerate(labs):
        cx = Lf + slot*(i+0.5); c = ch[l]; y0, y1 = Y(0), Y(c); top = min(y0, y1)
        o.append(f'<path d="M{cx-bw/2:.1f},{y0:.1f} V{top+4:.1f} Q{cx-bw/2:.1f},{top:.1f} {cx-bw/2+4:.1f},{top:.1f} H{cx+bw/2-4:.1f} Q{cx+bw/2:.1f},{top:.1f} {cx+bw/2:.1f},{top+4:.1f} V{y0:.1f} Z" fill="{seg(TM[l])}"/>')
        o.append(f'<text x="{cx:.1f}" y="{top-8:.1f}" text-anchor="middle" font-family="{MONO}" font-size="12" fill="{INK}">{c:+.0f}</text>')
        o.append(f'<text x="{cx:.1f}" y="{H-32}" text-anchor="middle" font-family="{MONO}" font-size="12" fill="{MUTED}">{l}</text>')
    for l, txt in [("1M", "Front end"), ("3Y", "Belly"), ("20Y", "Long end")]:
        i = labs.index(l); o.append(f'<text x="{Lf+slot*i+8:.1f}" y="{H-8}" font-family="Instrument Sans" font-size="12" fill="{MUTED}">{txt}</text>')
    o.append("</svg>"); save("move", o)
move()

# ---------------- STIR priced vs delivered (two paths) ----------------
def stir():
    rows = L["stir"]; n = len(rows)
    W, H = 700, 260; Lf, R, T, B = 8, 52, 16, 30; pw, ph = W-Lf-R, H-T-B
    ylo, yhi = -200, 300; X = lambda i: Lf + pw*i/(n-1); Y = lambda v: T + ph*(1-(v-ylo)/(yhi-ylo)); bw = max(pw/n-1, 1.5)
    o = head(W, H); grid(o, Lf, pw, Y, [-200, -100, 0, 100, 200, 300], lambda v: f"{v:+d}" if v else "0")
    pos, neg, unk = [], [], []
    for i, r in enumerate(rows):
        x = X(i)-bw/2
        if r["surprise"] is None:
            unk.append(f"M{x:.1f},{Y(0)-1:.1f} h{bw:.1f} v2 h{-bw:.1f} Z"); continue
        v = max(min(r["surprise"], yhi), ylo); y0, y1 = Y(0), Y(v)
        (pos if v > 0 else neg).append(f"M{x:.1f},{min(y0,y1):.1f} h{bw:.1f} v{abs(y1-y0):.1f} h{-bw:.1f} Z")
    o.append(f'<path d="{" ".join(pos)}" fill="{FRONT}"/>')
    o.append(f'<path d="{" ".join(neg)}" fill="{FRONT}" fill-opacity="0.45"/>')
    o.append(f'<path d="{" ".join(unk)}" fill="{INK}" fill-opacity="0.25"/>')
    for i, r in enumerate(rows):
        if r["month"].endswith("-01") and int(r["month"][:4]) % 2 == 1 or r["month"] == "2026-01":
            o.append(f'<text x="{X(i):.1f}" y="{H-8}" font-family="{MONO}" font-size="12" fill="{MUTED}">{r["month"][:4]}</text>')
    o.append("</svg>"); save("stir", o)
    idx = {r["month"]: i for i, r in enumerate(rows)}
    return {m: (round(X(idx[m]), 1), round(Y(rows[idx[m]]["surprise"] or 0), 1)) for m in ["2022-05", "2020-01", "2019-06"] if m in idx}, X(next(i for i, r in enumerate(rows) if r["surprise"] is None))
print("stir anchors", stir())

# ---------------- term premium since Jul 2024 ----------------
def tp():
    pts = series("THREEFYTP10", "2024-07-01")
    W, H = 600, 220; Lf, R, T, B = 4, 52, 16, 30; pw, ph = W-Lf-R, H-T-B
    d0 = date(2024, 7, 1); span = (date.fromisoformat(pts[-1][0]) - d0).days
    X = lambda d: Lf + pw*(date.fromisoformat(d)-d0).days/span; ylo, yhi = -0.25, 1.25; Y = lambda v: T + ph*(1-(v-ylo)/(yhi-ylo))
    o = head(W, H); grid(o, Lf, pw, Y, [0, 0.5, 1.0], lambda v: f"{v:.2f}%")
    o.append(f'<rect x="{X("2024-09-18"):.1f}" y="{T}" width="{X("2024-12-19")-X("2024-09-18"):.1f}" height="{ph}" fill="{INK}" fill-opacity="0.05"/>')
    o.append(f'<text x="{X("2024-09-18")+6:.1f}" y="{T+14}" font-family="Instrument Sans" font-size="12" fill="{INK}">Fed cuts 100bp</text>')
    o.append(f'<path d="{path_of([(X(d), Y(v)) for d, v in pts])}" fill="none" stroke="{LONG}" stroke-width="2" stroke-linejoin="round"/>')
    o.append(f'<circle cx="{X(pts[-1][0]):.1f}" cy="{Y(pts[-1][1]):.1f}" r="4" fill="{LONG}" stroke="#fff" stroke-width="2"/>')
    for d, lab in [("2024-07-01", "Jul 2024"), ("2025-01-01", "2025"), ("2026-01-01", "2026")]:
        o.append(f'<text x="{X(d):.1f}" y="{H-8}" font-family="{MONO}" font-size="12" fill="{MUTED}">{lab}</text>')
    o.append("</svg>"); save("tp", o)
tp()

# ---------------- belly fly, 12 months with usual range ----------------
def fly():
    import statistics
    s2, s5, s10 = (dict(series(x, "2016-01-01")) for x in ("DGS2", "DGS5", "DGS10"))
    allp = [(d, (2*s5[d]-s2[d]-s10[d])*100) for d in sorted(s5) if d in s2 and d in s10]
    vals = sorted(v for _, v in allp); q = lambda p: vals[int(p*(len(vals)-1))]
    lo25, hi75 = q(0.25), q(0.75)
    start = (date.fromisoformat(L["today"]) - timedelta(days=365)).isoformat()
    pts = [(d, v) for d, v in allp if d >= start]
    W, H = 660, 240; Lf, R, T, B = 4, 48, 14, 28; pw, ph = W-Lf-R, H-T-B
    ylo, yhi = -40, 20; X = lambda i: Lf + pw*i/(len(pts)-1); Y = lambda v: T + ph*(1-(v-ylo)/(yhi-ylo))
    o = head(W, H)
    o.append(f'<rect x="{Lf}" y="{Y(hi75):.1f}" width="{pw}" height="{Y(lo25)-Y(hi75):.1f}" fill="{INK}" fill-opacity="0.05"/>')
    grid(o, Lf, pw, Y, [-40, -20, 0, 20], lambda v: f"{v:+d}" if v else "0")
    o.append(f'<text x="{Lf+8}" y="{Y(hi75)+14:.1f}" font-family="Instrument Sans" font-size="12" fill="{MUTED}">usual range, 10 years</text>')
    o.append(f'<path d="{path_of([(X(i), Y(v)) for i, (_, v) in enumerate(pts)])}" fill="none" stroke="{BELLY}" stroke-width="2" stroke-linejoin="round"/>')
    o.append(f'<circle cx="{X(len(pts)-1):.1f}" cy="{Y(pts[-1][1]):.1f}" r="4" fill="{BELLY}" stroke="#fff" stroke-width="2"/>')
    for i, lab in [(0, date.fromisoformat(pts[0][0]).strftime("%b %Y")), (len(pts)//2, date.fromisoformat(pts[len(pts)//2][0]).strftime("%b %Y"))]:
        o.append(f'<text x="{X(i):.1f}" y="{H-6}" font-family="{MONO}" font-size="12" fill="{MUTED}">{lab}</text>')
    o.append(f'<text x="{X(len(pts)-1):.1f}" y="{H-6}" text-anchor="end" font-family="{MONO}" font-size="12" fill="{MUTED}">Nov</text>')
    o.append("</svg>"); save("fly", o)
    return round(lo25, 1), round(hi75, 1), round(pts[-1][1], 1)
print("fly range", fly())

# ---------------- extra numbers for text ----------------
r2 = lambda x: round(x, 2)
print("classic", [(n, r2(f)) for n, f, _, _ in res["classic"]])
print("cut", [(n, r2(f)) for n, f, _, _ in res["cut"]])
print("tenor", [(n, r2(f)) for n, f, _, _ in res["tenor"]])
yr = res["yearly"]; hi = max(yr, key=lambda x: x[1]); lo = min(yr, key=lambda x: x[1])
print("yearly hi", hi[0], r2(hi[1]), "lo", lo[0], r2(lo[1]), "last10 avg", r2(sum(f for n, f, a, b in yr if a >= 20)/10))
s5y5 = [(d, ((1+v10/100)**10/(1+v5/100)**5)**0.2*100-100) for d, v5, v10 in
        [(d, v, dict(series("DGS10", "2025-11-01")).get(d)) for d, v in series("DGS5", "2025-11-01")] if v10]
vals = [v for _, v in s5y5]; print("5y5y 1y pct", round(100*sum(v <= vals[-1] for v in vals)/len(vals)))
# 2024 episode
def at(sid, d): return [v for dd, v in series(sid, "2024-01-01") if dd <= d][-1]
print("2024 ep: 3M", r2((at("DGS3MO", "2025-01-14")-at("DGS3MO", "2024-09-17"))*100), "30Y", r2((at("DGS30", "2025-01-14")-at("DGS30", "2024-09-17"))*100))
print("3M chg now", L["move"]["changes"]["3M"], "fed chg", (L["fed"]["mid"] - (at("DFEDTARU", L["compare"]) + at("DFEDTARL", L["compare"]))/2)*100)
print("feb27 2Y", at("DGS2", "2026-02-27"), "fed mid", (at("DFEDTARU", "2026-02-27")+at("DFEDTARL", "2026-02-27"))/2, "2Y now", L["now"]["2Y"])
