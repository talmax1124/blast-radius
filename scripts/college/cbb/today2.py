#!/usr/bin/env python3
"""CBB v2 picks vs OPENING lines for upcoming games.

The v2 backtest (backtest2.md) found no edge against closing lines, but a real one against openers:
when the model (ratings fit on results + past closing lines) differs from the opening spread by 5+
points, the close moved toward the model 85% of the time and the model side went 46-25 ATS vs the
opener. So the play is to bet EARLY, at or near the opening number, before the market moves.

Usage:  python3 today2.py 20261202 [20261203 ...]
Run fetch.py current + fetch.py odds (with CBB_TODAY set to the slate date) and fetch_box.py first.
"""
import json, os, sys

import model2 as V

HERE = os.path.dirname(os.path.abspath(__file__))


def main(dates):
    cfg = json.load(open(os.path.join(V.DATA, "v2_params.json")))
    P = cfg["params"]
    thr = (cfg["rules"].get("spread_open") or [5])[0]
    odds = json.load(open(os.path.join(V.DATA, "odds.json")))
    prev = V.load(2026)
    cur = V.load(2027)
    R0 = V.fit(prev, None, P["lam"], 0.0)
    R = V.fit(cur, R0, P["lam"], P["rho"], odds=odds, mkt_w=P.get("mkt_w", 0.0), half_life=P.get("half_life"), ref=max(dates))
    games = json.load(open(os.path.join(V.DATA, "games_2027.json")))
    d1 = V.d1_set()
    rows = []
    for D in dates:
        for g in games.get(D, []):
            if g.get("completed") or g["home_id"] not in d1 or g["away_id"] not in d1:
                continue
            o = odds.get(g["id"]) or {}
            op, cl = o.get("spread_home_open"), o.get("spread_home_close")
            if op is None and cl is None:
                continue
            m, t, poss = V.predict(R, g)
            model_sp = -m  # home spread convention (negative = home favored)
            gap_open = None if op is None else op - model_sp
            gap_now = None if cl is None else cl - model_sp
            rows.append((abs(gap_open or 0), D, g, op, cl, model_sp, gap_open, gap_now))
    rows.sort(key=lambda r: -r[0])
    print(f"Rule: bet the model side when |model - OPENING spread| >= {thr}. 'now' = latest DraftKings number.\n")
    print("| date | matchup | open (home) | now (home) | model (home) | gap vs open | side | still at/near open? |")
    print("|---|---|---|---|---|---|---|---|")
    for _, D, g, op, cl, ms, go, gn in rows:
        side = ""
        if go is not None and abs(go) >= thr:
            side = f"{g['home'] if go > 0 else g['away']}"
        near = "-" if op is None or cl is None else ("yes" if abs(cl - op) <= 1.0 else f"moved {cl - op:+.1f}")
        site = " (N)" if g["neutral"] else ""
        f = lambda v: "-" if v is None else f"{v:+.1f}"
        print(f"| {D} | {g['away']} @ {g['home']}{site} | {f(op)} | {f(cl)} | {ms:+.1f} | {f(go)} | {side or '-'} | {near} |")


if __name__ == "__main__":
    main(sys.argv[1:] or [os.environ.get("CBB_TODAY", "20261201")])
