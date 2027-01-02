#!/usr/bin/env python3
"""Fetch per-team box-score stats (yards, plays, turnovers, possession) for completed CFB games.

Reads data/games_{season}.json (written by fetch.py) and caches ESPN summary team stats in
data/box_{season}.json, keyed by game id. Re-running only fetches games not cached yet.

Usage:
  python3 fetch_box.py            # seasons 2024 2025 2026
  python3 fetch_box.py 2026       # one season
"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor

from fetch import get_json

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
SUMMARY = "https://site.api.espn.com/apis/site/v2/sports/football/college-football/summary?event={}"


def _num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def _pair(v, sep):
    try:
        a, b = str(v).split(sep)
        return float(a), float(b)
    except ValueError:
        return None, None


def _clock(v):
    try:
        m, s = str(v).split(":")
        return int(m) + int(s) / 60.0
    except ValueError:
        return None


def parse_team(t):
    s = {x["name"]: x.get("displayValue") for x in t.get("statistics", [])}
    comp, att = _pair(s.get("completionAttempts"), "/")
    rush_att = _num(s.get("rushingAttempts"))
    third_conv, third_att = _pair(s.get("thirdDownEff"), "-")
    plays = (att or 0) + (rush_att or 0)
    return {
        "team_id": str(t["team"]["id"]),
        "yards": _num(s.get("totalYards")),
        "pass_yards": _num(s.get("netPassingYards")),
        "rush_yards": _num(s.get("rushingYards")),
        "pass_att": att,
        "rush_att": rush_att,
        "plays": plays or None,
        "turnovers": _num(s.get("turnovers")),
        "first_downs": _num(s.get("firstDowns")),
        "third_conv": third_conv,
        "third_att": third_att,
        "possession": _clock(s.get("possessionTime")),
    }


def fetch_game(gid):
    d = get_json(SUMMARY.format(gid))
    if not d:
        return gid, None
    teams = (d.get("boxscore") or {}).get("teams") or []
    if len(teams) != 2:
        return gid, None
    rows = [parse_team(t) for t in teams]
    if any(r["plays"] is None or r["yards"] is None for r in rows):
        return gid, None
    return gid, {r["team_id"]: r for r in rows}


def fetch_season(season):
    games = json.load(open(os.path.join(DATA, f"games_{season}.json")))
    path = os.path.join(DATA, f"box_{season}.json")
    cache = json.load(open(path)) if os.path.exists(path) else {}
    todo = [g["id"] for g in games if g.get("completed") and 80 in g.get("groups", []) and g["id"] not in cache]
    print(f"{season}: {len(cache)} cached, fetching {len(todo)}", flush=True)
    with ThreadPoolExecutor(12) as ex:
        for i, (gid, box) in enumerate(ex.map(fetch_game, todo), 1):
            if box:
                cache[gid] = box
            if i % 200 == 0:
                print(f"  {i}/{len(todo)}", flush=True)
                json.dump(cache, open(path, "w"))
    json.dump(cache, open(path, "w"))
    print(f"{season}: {len(cache)} games with box stats", flush=True)


if __name__ == "__main__":
    for s in (sys.argv[1:] or ["2024", "2025", "2026"]):
        fetch_season(int(s))
