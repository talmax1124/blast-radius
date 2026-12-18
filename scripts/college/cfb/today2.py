#!/usr/bin/env python3
"""v2 numbers for upcoming FBS games (informational: the v2 backtest found no betting edge).

Fits the efficiency model on every completed 2026 FBS game (prior = 2025 final, chained from 2024),
uses the params and feature weights frozen in data/v2_params.json, and prints model vs market for
games that have not been played yet. Run fetch.py, fetch_box.py and backtest2.py first.
"""
import json, os
from datetime import datetime
from zoneinfo import ZoneInfo

import model as M
import model2 as V

ET = ZoneInfo("America/New_York")


def main():
    cfg = json.load(open(os.path.join(V.DATA, "v2_params.json")))
    P, w = cfg["params"], cfg["weights"]
    prior24 = V.fit(V.load(2024)[1], None, P["lam"], 0.0)
    prior25 = V.fit(V.load(2025)[1], prior24, P["lam"], P["rho"])
    gs, rows26, tier = V.load(2026)
    R = V.fit(rows26, prior25, P["lam"], P["rho"])
    up = [g for g in gs if not g["completed"] and tier.get(g["home_id"]) == "FBS" and tier.get(g["away_id"]) == "FBS"]
    up.sort(key=lambda g: g["date"])
    print("| kickoff (ET) | matchup | home line | v2 home | edge | total | v2 total | edge |")
    print("|---|---|---|---|---|---|---|---|")
    for g in up:
        m, t = V.predict(R, w, g)
        sp, tot = M.home_spread(g), M.total_line(g)
        k = datetime.fromisoformat(g["date"].replace("Z", "+00:00")).astimezone(ET).strftime("%a %m/%d %I:%M %p")
        line = "-" if sp is None else f"{sp:+.1f}"
        edge = "-" if sp is None else f"{(-m) - sp:+.1f}"
        tl = "-" if tot is None else f"{tot:.1f}"
        te = "-" if tot is None else f"{t - tot:+.1f}"
        site = " (neutral)" if g["neutral"] else ""
        print(f"| {k} | {g['away']} @ {g['home']}{site} | {line} | {-m:+.1f} | {edge} | {tl} | {t:.1f} | {te} |")


if __name__ == "__main__":
    main()
