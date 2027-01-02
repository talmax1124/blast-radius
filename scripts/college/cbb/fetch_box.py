#!/usr/bin/env python3
"""Fetch per-team box stats needed for possessions (FGA, OREB, TO, FTA) for completed D-I games.

Reads data/games_<season>.json (written by fetch.py) and caches ESPN summary team stats in
data/box_<season>.json, keyed by game id. Re-running only fetches games not cached yet.

Usage:
  python3 fetch_box.py            # games_2026.json (prior season) and games_2027.json (current)
  python3 fetch_box.py 2027       # one season file
"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor

from fetch import get_json

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
SUMMARY = "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/summary?event={}"


def _made_att(v):
    try:
        a, b = str(v).split("-")
        return float(a), float(b)
    except ValueError:
        return None, None


def _num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def parse_team(t):
    s = {x["name"]: x.get("displayValue") for x in t.get("statistics", [])}
    fgm, fga = _made_att(s.get("fieldGoalsMade-fieldGoalsAttempted"))
    tpm, tpa = _made_att(s.get("threePointFieldGoalsMade-threePointFieldGoalsAttempted"))
    ftm, fta = _made_att(s.get("freeThrowsMade-freeThrowsAttempted"))
    oreb = _num(s.get("offensiveRebounds"))
    to = _num(s.get("totalTurnovers")) if s.get("totalTurnovers") is not None else _num(s.get("turnovers"))
    return {"team_id": str(t["team"]["id"]), "fga": fga, "fgm": fgm, "tpa": tpa, "tpm": tpm,
            "fta": fta, "ftm": ftm, "oreb": oreb, "dreb": _num(s.get("defensiveRebounds")), "to": to}


def fetch_game(gid):
    d = get_json(SUMMARY.format(gid))
    teams = ((d or {}).get("boxscore") or {}).get("teams") or []
    if len(teams) != 2:
        return gid, None
    rows = [parse_team(t) for t in teams]
    if any(r[k] is None for r in rows for k in ("fga", "fta", "oreb", "to")):
        return gid, None
    return gid, {r["team_id"]: r for r in rows}


def fetch(season):
    games = json.load(open(os.path.join(DATA, f"games_{season}.json")))
    path = os.path.join(DATA, f"box_{season}.json")
    cache = json.load(open(path)) if os.path.exists(path) else {}
    todo = [g["id"] for day in games.values() for g in day if g.get("completed") and g["id"] not in cache]
    print(f"{season}: {len(cache)} cached, fetching {len(todo)}", flush=True)
    with ThreadPoolExecutor(12) as ex:
        for i, (gid, box) in enumerate(ex.map(fetch_game, todo), 1):
            if box:
                cache[gid] = box
            if i % 500 == 0:
                print(f"  {i}/{len(todo)}", flush=True)
                json.dump(cache, open(path, "w"))
    json.dump(cache, open(path, "w"))
    print(f"{season}: {len(cache)} games with box stats", flush=True)


if __name__ == "__main__":
    for s in (sys.argv[1:] or ["2027", "2026"]):
        fetch(int(s))
