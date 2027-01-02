#!/usr/bin/env python3
"""Fetch per-player box scores for completed D-I games (for the player-prop backtest).

Reads data/games_<season>.json and caches data/pbox_<season>.json:
  {game_id: {"date": YYYYMMDD, "players": [{id, name, team, opp, min, pts, reb, ast, threes, blk, starter}]}}
Re-running only fetches games not cached yet.

Usage:  python3 fetch_pbox.py [season]      (default 2027, the current season)
"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor

from fetch import get_json

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
SUMMARY = "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/summary?event={}"


def _i(v):
    try:
        return int(float(v))
    except (TypeError, ValueError):
        return None


def fetch_game(g):
    d = get_json(SUMMARY.format(g["id"]))
    teams = ((d or {}).get("boxscore") or {}).get("players") or []
    if len(teams) != 2:
        return g["id"], None
    ids = [str(t["team"]["id"]) for t in teams]
    out = []
    for k, t in enumerate(teams):
        st = (t.get("statistics") or [{}])[0]
        keys = st.get("keys") or []
        for a in st.get("athletes", []):
            if a.get("didNotPlay") or not a.get("stats"):
                continue
            s = dict(zip(keys, a["stats"]))
            three = str(s.get("threePointFieldGoalsMade-threePointFieldGoalsAttempted", "")).split("-")[0]
            row = {"id": str(a["athlete"]["id"]), "name": a["athlete"]["displayName"], "team": ids[k], "opp": ids[1 - k],
                   "min": _i(s.get("minutes")), "pts": _i(s.get("points")), "reb": _i(s.get("rebounds")),
                   "ast": _i(s.get("assists")), "threes": _i(three), "blk": _i(s.get("blocks")), "starter": bool(a.get("starter"))}
            if row["min"] is not None and row["pts"] is not None:
                out.append(row)
    return g["id"], {"date": g["date"], "players": out}


def fetch(season):
    games = json.load(open(os.path.join(DATA, f"games_{season}.json")))
    path = os.path.join(DATA, f"pbox_{season}.json")
    cache = json.load(open(path)) if os.path.exists(path) else {}
    todo = [g for day in games.values() for g in day if g.get("completed") and g["id"] not in cache]
    print(f"{season}: {len(cache)} cached, fetching {len(todo)}", flush=True)
    with ThreadPoolExecutor(12) as ex:
        for i, (gid, box) in enumerate(ex.map(fetch_game, todo), 1):
            if box:
                cache[gid] = box
            if i % 400 == 0:
                print(f"  {i}/{len(todo)}", flush=True)
                json.dump(cache, open(path, "w"))
    json.dump(cache, open(path, "w"))
    print(f"{season}: {len(cache)} games with player box scores", flush=True)


if __name__ == "__main__":
    fetch(int(sys.argv[1]) if len(sys.argv) > 1 else 2027)
