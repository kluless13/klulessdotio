"""Fetch FRED series and compute every number the Curve blocks design shows.

Prototype for the real build: pure functions over daily series, no LLM text.
Run: python3 live.py  (writes fred/*.csv cache and live.json)
"""
import csv, io, json, math, os, statistics, urllib.request
from datetime import date, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "fred")
START = "2014-01-01"

TENORS = [("DGS1MO", 1/12, "1M"), ("DGS3MO", 0.25, "3M"), ("DGS6MO", 0.5, "6M"), ("DGS1", 1, "1Y"),
          ("DGS2", 2, "2Y"), ("DGS3", 3, "3Y"), ("DGS5", 5, "5Y"), ("DGS7", 7, "7Y"),
          ("DGS10", 10, "10Y"), ("DGS20", 20, "20Y"), ("DGS30", 30, "30Y")]
OTHER = ["DFEDTARU", "DFEDTARL", "EFFR", "IORB", "SOFR", "SOFR90DAYAVG", "DTB3",
         "DFII10", "T10YIE", "T5YIFR", "THREEFYTP10"]


def fetch(sid):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, f"{sid}_full.csv")
    if not os.path.exists(path):
        url = f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={sid}&cosd={START}"
        with urllib.request.urlopen(url, timeout=30) as r:
            open(path, "wb").write(r.read())
    out = {}
    for row in csv.reader(open(path)):
        if len(row) != 2 or row[1] in ("", ".") or row[0].startswith("observation"):
            continue
        try:
            out[row[0]] = float(row[1])
        except ValueError:
            pass
    return out


def asof(series, d):
    """Latest value on or before date string d."""
    keys = [k for k in series if k <= d]
    return series[max(keys)] if keys else None


def pct_rank(values, x):
    return 100 * sum(v <= x for v in values) / len(values)


def hysteresis(prev, p, hi_word, lo_word):
    """Enter a label at the 85th/15th percentile, leave it only past the 75th/25th."""
    if prev == hi_word:
        return hi_word if p >= 75 else ("Usual" if p > 15 else lo_word)
    if prev == lo_word:
        return lo_word if p <= 25 else ("Usual" if p < 85 else hi_word)
    return hi_word if p >= 85 else (lo_word if p <= 15 else "Usual")


def fwd(s_a, a, s_b, b):
    if a == 0:
        return s_b
    return (((1 + s_b / 100) ** b / (1 + s_a / 100) ** a) ** (1 / (b - a)) - 1) * 100


def main():
    S = {sid: fetch(sid) for sid, _, _ in TENORS}
    O = {sid: fetch(sid) for sid in OTHER}
    curve_dates = sorted(set.intersection(*[set(S[s]) for s in ("DGS2", "DGS5", "DGS10", "DGS30")]))
    today = curve_dates[-1]
    compare = max(d for d in curve_dates if d <= (date.fromisoformat(today) - timedelta(days=91)).isoformat())

    def curve(d):
        return {lab: asof(S[sid], d) for sid, t, lab in TENORS}

    now, then = curve(today), curve(compare)
    tmap = {lab: t for _, t, lab in TENORS}
    cuts = [("1Y", None, "1Y"), ("1Y", "2Y", "1Y1Y"), ("2Y", "5Y", "2Y3Y"), ("5Y", "10Y", "5Y5Y"), ("10Y", "30Y", "10Y20Y")]

    def blocks(c):
        out = {}
        for a, b, n in cuts:
            if b is None:
                out[n] = c[a]
            else:
                out[n] = fwd(c[a], tmap[a], c[b], tmap[b])
        return out

    B, Bt = blocks(now), blocks(then)
    fed_mid = lambda d: (asof(O["DFEDTARU"], d) + asof(O["DFEDTARL"], d)) / 2

    # --- daily history for signals (last 10 years) ---
    ten_y_ago = (date.fromisoformat(today) - timedelta(days=3652)).isoformat()
    hist = [d for d in curve_dates if d >= ten_y_ago]
    front_h = [(d, (asof(S["DGS2"], d) - fed_mid(d)) * 100) for d in hist]
    fly_h = [(d, (2 * S["DGS5"][d] - S["DGS2"][d] - S["DGS10"][d]) * 100) for d in hist if d in S["DGS5"]]
    tp_h = [(d, v) for d, v in sorted(O["THREEFYTP10"].items()) if d >= ten_y_ago]

    def signal(h, hi_word, lo_word):
        vals = [v for _, v in h]
        cur = h[-1][1]
        p = pct_rank(vals, cur)
        z = (cur - statistics.mean(vals)) / statistics.pstdev(vals)
        word = hi_word if p >= 85 else (lo_word if p <= 15 else "Usual")
        return {"value": cur, "pct": p, "z": z, "label": word, "asof": h[-1][0]}

    sig = {
        "front": signal(front_h, "Stretched", "Stretched low"),
        "belly": signal(fly_h, "Cheap", "Rich"),
        "long": signal(tp_h, "Stretched", "Low"),
    }

    # alerts: label changes in the last 90 days, from the same rule
    def label_changes(h, hi_word, lo_word, since):
        vals = [v for _, v in h]
        out, prev = [], "Usual"
        for d, v in h:
            p = pct_rank(vals, v)
            w = hysteresis(prev, p, hi_word, lo_word)
            if w != prev and d >= since:
                out.append({"date": d, "from": prev, "to": w, "value": v, "pct": p})
            prev = w
        return out, prev

    since = compare
    alerts = {}
    for key, h, hi, lo in [("front", front_h, "Stretched", "Stretched low"), ("belly", fly_h, "Cheap", "Rich"), ("long", tp_h, "Stretched", "Low")]:
        alerts[key], state = label_changes(h, hi, lo, since)
        sig[key]["label"] = state

    # curve move + classification
    ch = {lab: (now[lab] - then[lab]) * 100 for lab in now}
    s2, s30 = ch["2Y"], ch["30Y"]
    slope = s30 - s2
    if s2 < 0 and s30 > 0:
        kind = "Steepening twist"
    elif s2 > 0 and s30 < 0:
        kind = "Flattening twist"
    elif abs(slope) < 5:
        kind = "Parallel " + ("rise" if s2 > 0 else "fall")
    elif s2 >= 0 and s30 >= 0:
        kind = "Bear steepener" if slope > 0 else "Bear flattener"
    else:
        kind = "Bull steepener" if slope < 0 and abs(s2) > abs(s30) else "Bull flattener"
        if s2 < s30:
            kind = "Bull steepener"
    spreads = {}
    for n, a, b in [("2s10s", "2Y", "10Y"), ("2s30s", "2Y", "30Y"), ("3m30s", "3M", "30Y"), ("5s30s", "5Y", "30Y")]:
        spreads[n] = {"now": (now[b] - now[a]) * 100, "chg": ((now[b] - now[a]) - (then[b] - then[a])) * 100}

    # funding
    fund = {k: asof(O[k], today) for k in ["DTB3", "SOFR", "SOFR90DAYAVG", "EFFR", "IORB"]}
    fund["bill_minus_sofr"] = (fund["DTB3"] - fund["SOFR"]) * 100

    # long end
    longend = {k: asof(O[k], today) for k in ["DFII10", "T10YIE", "T5YIFR", "THREEFYTP10"]}

    # STIR priced vs delivered (monthly, 1Y yield vs average Fed mid over next 12 months)
    months = sorted({d[:7] for d in curve_dates if d >= "2015-01"})
    stir = []
    for m in months:
        d = max(x for x in curve_dates if x[:7] == m)
        priced = (asof(S["DGS1"], d) - fed_mid(d)) * 100
        end = date.fromisoformat(d) + timedelta(days=365)
        if end.isoformat() > today:
            stir.append({"month": m, "priced": priced, "delivered": None, "surprise": None})
            continue
        pts = [fed_mid((date.fromisoformat(d) + timedelta(days=k)).isoformat()) for k in range(15, 366, 30)]
        delivered = (sum(pts) / len(pts) - fed_mid(d)) * 100
        stir.append({"month": m, "priced": priced, "delivered": delivered, "surprise": delivered - priced})

    out = {
        "today": today, "compare": compare, "now": now, "then": then, "blocks": B, "blocks_then": Bt,
        "fed": {"upper": asof(O["DFEDTARU"], today), "lower": asof(O["DFEDTARL"], today), "mid": fed_mid(today)},
        "front_gap_bp": sig["front"]["value"], "signals": sig, "alerts": alerts,
        "move": {"changes": ch, "kind": kind, "spreads": spreads},
        "funding": fund, "longend": longend,
        "fly_bp": sig["belly"]["value"],
        "stir": stir,
        "history_tail": {"front": front_h[-260:], "fly": fly_h[-260:], "tp": tp_h[-600:]},
    }
    json.dump(out, open(os.path.join(HERE, "live.json"), "w"), indent=1)
    r = lambda x: None if x is None else round(x, 2)
    print("today", today, "compare", compare)
    print("now", {k: r(v) for k, v in now.items()})
    print("blocks", {k: r(v) for k, v in B.items()}, "then", {k: r(v) for k, v in Bt.items()})
    print("fed", out["fed"])
    print("signals", {k: {kk: (r(vv) if isinstance(vv, float) else vv) for kk, vv in v.items()} for k, v in sig.items()})
    print("alerts", alerts)
    print("move", {k: r(v) for k, v in ch.items()}, kind)
    print("spreads", {k: {kk: r(vv) for kk, vv in v.items()} for k, v in spreads.items()})
    print("funding", {k: r(v) for k, v in fund.items()})
    print("longend", longend)
    big = sorted([x for x in stir if x["surprise"] is not None], key=lambda x: -abs(x["surprise"]))[:6]
    print("biggest surprises", [(x["month"], r(x["priced"]), r(x["delivered"]), r(x["surprise"])) for x in big])
    print("stir last", [(x["month"], r(x["priced"])) for x in stir[-3:]])


if __name__ == "__main__":
    main()
