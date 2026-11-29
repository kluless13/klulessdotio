"""Everything the page shows that would otherwise need a hand edit, derived from data.

Run daily (cron). No manual inputs:
- FOMC meeting dates: parsed from the Fed's calendar page.
- Fed moves (chart markers, "jump to" shortcuts, episodes): detected from FRED DFEDTARU.
- Expectations path and its short labels: computed from FRED Treasury yields.
Every string is a template filled from numbers; if a number is missing, the line is hidden.
"""
from __future__ import annotations

import os
import re
import urllib.request
from dataclasses import dataclass
from datetime import date, timedelta

from live import asof, fetch  # same folder; FRED CSV cache + as-of lookup

FOMC_URL = "https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm"
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fred")
MONTHS = {m: i for i, m in enumerate(
    ["January", "February", "March", "April", "May", "June", "July",
     "August", "September", "October", "November", "December"], start=1)}
SHORT = {m[:3]: i for m, i in MONTHS.items()}


# ---------------------------------------------------------------- FOMC dates
def fomc_decision_days(html: str | None = None) -> list[date]:
    """Scheduled meeting decision days (second day of each meeting), all years on the page."""
    if html is None:
        req = urllib.request.Request(FOMC_URL, headers={"User-Agent": "curve-blocks"})
        with urllib.request.urlopen(req, timeout=30) as r:
            html = r.read().decode("utf-8", "ignore")
    days: list[date] = []
    parts = re.split(r"(\d{4}) FOMC Meetings", html)
    for i in range(1, len(parts), 2):
        year, body = int(parts[i]), parts[i + 1]
        months = re.findall(r'fomc-meeting__month[^>]*>\s*<strong>([^<]+)</strong>', body)
        dates = re.findall(r'fomc-meeting__date[^>]*>([^<]+)<', body)
        for mon, dd in zip(months, dates):
            dd = dd.strip()
            if "notation" in dd.lower() or "unscheduled" in dd.lower():
                continue
            last_month = mon.split("/")[-1].strip()
            m = MONTHS.get(last_month) or SHORT.get(last_month[:3])
            day = re.findall(r"\d+", dd)
            if m and day:
                days.append(date(year, m, int(day[-1])))
    return sorted(set(days))


def next_meeting(today: date, days: list[date]) -> date | None:
    """Next decision day after today, or None if the Fed hasn't published it yet."""
    upcoming = [d for d in days if d > today]
    return upcoming[0] if upcoming else None


# ---------------------------------------------------------------- Fed moves
@dataclass(frozen=True)
class FedMove:
    day: str
    bp: int  # +25 hike, -50 cut, ...


def fed_moves(since: str = "2015-01-01", meetings: list[date] | None = None) -> list[FedMove]:
    """Every change in the target range's upper bound, from FRED.

    FRED dates a move from the day it takes effect, usually the day after the decision.
    With meeting dates supplied, each move is snapped back to its decision day (within 3 days).
    """
    upper = sorted((d, v) for d, v in fetch("DFEDTARU").items() if d >= since)
    moves, prev = [], None
    for d, v in upper:
        if prev is not None and v != prev:
            day = date.fromisoformat(d)
            if meetings:
                near = [m for m in meetings if timedelta(0) <= day - m <= timedelta(days=3)]
                day = near[-1] if near else day
            moves.append(FedMove(day.isoformat(), round((v - prev) * 100)))
        prev = v
    return moves


def episodes(moves: list[FedMove]) -> list[dict]:
    """First move of each new cycle (a change of direction): the "jump to" shortcuts."""
    out, last_sign = [], 0
    for mv in moves:
        sign = 1 if mv.bp > 0 else -1
        if sign != last_sign:
            word = "hike" if sign > 0 else "cut"
            out.append({"day": mv.day, "label": f"First {word}, {date.fromisoformat(mv.day):%b %Y}"})
        last_sign = sign
    return list(reversed(out))  # newest first


# ---------------------------------------------------------------- expectations
SLICES = [(None, "DGS1MO", 0, 1 / 12), ("DGS1MO", "DGS3MO", 1 / 12, 0.25),
          ("DGS3MO", "DGS6MO", 0.25, 0.5), ("DGS6MO", "DGS1", 0.5, 1.0),
          ("DGS1", "DGS2", 1.0, 2.0), ("DGS2", "DGS3", 2.0, 3.0)]


def _fwd(ra: float, ta: float, rb: float, tb: float) -> float:
    return (((1 + rb / 100) ** tb / (1 + ra / 100) ** ta) ** (1 / (tb - ta)) - 1) * 100


def expectations(on: str) -> dict:
    y = {k: asof(fetch(k), on) for _, k, _, _ in SLICES}
    mid = (asof(fetch("DFEDTARU"), on) + asof(fetch("DFEDTARL"), on)) / 2
    path = []
    for a, b, ta, tb in SLICES:
        rate = y[b] if a is None else _fwd(y[a], ta, y[b], tb)
        path.append({"from_y": ta, "to_y": tb, "rate": rate, "vs_fed_bp": (rate - mid) * 100})
    return {"on": on, "fed_mid": mid, "path": path}


# ---------------------------------------------------------------- templates
def moves_label(bp: float) -> str:
    """+81 -> '~3 hikes', -61 -> '~2 cuts', +8 -> 'No change'. Quarter-point steps."""
    n = round(bp / 25)
    if n == 0:
        return "No change"
    word = "hike" if n > 0 else "cut"
    return f"~{abs(n)} {word}{'s' if abs(n) > 1 else ''}"


def meeting_label(bp_next_3m: float, meeting: date | None) -> str | None:
    """Short read for the next meeting, or None (hidden) if no meeting is published."""
    if meeting is None:
        return None
    verb = "Hike" if bp_next_3m >= 12.5 else ("Cut" if bp_next_3m <= -12.5 else "Hold")
    return f"{verb} priced for {meeting:%-d %b}"


def expectations_card(today: str, compare: str, year_ago: str, meetings: list[date]) -> dict:
    """Everything the card renders. Numbers in, short strings out."""
    now, then, ago = expectations(today), expectations(compare), expectations(year_ago)
    year_out = now["path"][3]["vs_fed_bp"]   # months 6-12
    next_3m = now["path"][1]["vs_fed_bp"]    # months 1-3, covers the next meeting
    meeting = next_meeting(date.fromisoformat(today), meetings)
    return {
        "headline": moves_label(year_out),
        "headline_sub": "priced within a year",
        "meeting": meeting_label(next_3m, meeting),
        "rows": [
            {"when": "1 year ago", "bp": round(ago["path"][4]["vs_fed_bp"]), "label": moves_label(ago["path"][4]["vs_fed_bp"])},
            {"when": f"{date.fromisoformat(compare):%-d %b}", "bp": round(then["path"][4]["vs_fed_bp"]), "label": moves_label(then["path"][4]["vs_fed_bp"])},
            {"when": "Now", "bp": round(now["path"][4]["vs_fed_bp"]), "label": moves_label(now["path"][4]["vs_fed_bp"])},
        ],
        "note": "Near months include bill supply",
        "path_now": now["path"], "path_year_ago": ago["path"], "fed_mid": now["fed_mid"],
    }


if __name__ == "__main__":
    days = fomc_decision_days()
    today = "2026-11-25"
    print("next meeting:", next_meeting(date.fromisoformat(today), days))
    mv = fed_moves(meetings=days)
    print("fed moves since 2024:", [(m.day, m.bp) for m in mv if m.day >= "2024"])
    print("episodes:", episodes(mv)[:4])
    card = expectations_card(today, "2026-08-26", "2025-11-25", days)
    print({k: v for k, v in card.items() if not k.startswith("path")})
    # what happens once the Fed hasn't published next year's dates yet
    print("after the last published meeting:", meeting_label(30, next_meeting(date(2026, 12, 20), days)))
