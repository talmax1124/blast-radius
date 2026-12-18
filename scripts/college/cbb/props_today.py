#!/usr/bin/env python3
"""Grade a CBB player-prop board with the opponent + pace adjusted method (see props_backtest.md).

Board file: one line per stat/line group, `stat|line|Name A, Name B` with stat in pts, reb, ast, threes, pra, ar.
Usage:  python3 props_today.py data/chalkboard_YYYYMMDD.txt YYYYMMDD
Run fetch.py current, fetch_box.py and fetch_pbox.py first so ratings and logs are current.
"""
import collections, json, math, os, re, statistics as st, sys, unicodedata

import model2 as V
from props_backtest import STATS, N_LAST, factors, val
from fetch import get_json

SB = "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?dates={}&groups=50&limit=400"
nm = lambda x: re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", x.replace("’", "'")).encode("ascii", "ignore").decode().lower())


def main(board_path, D):
    cfg = json.load(open(os.path.join(V.DATA, "v2_params.json")))
    pp = json.load(open(os.path.join(V.DATA, "props_params.json")))
    K, alpha, P = pp["K"], pp["alpha"], cfg["params"]
    odds = json.load(open(os.path.join(V.DATA, "odds.json")))
    R0 = V.fit(V.load(2026), None, P["lam"], 0.0)
    R = V.fit([g for g in V.load(2027) if g["date"] < D], R0, P["lam"], P["rho"], odds=odds,
              mkt_w=P.get("mkt_w", 0.0), half_life=P.get("half_life"), ref=D)
    pbox = json.load(open(os.path.join(V.DATA, "pbox_2027.json")))
    hist = collections.defaultdict(list)
    for b in pbox.values():
        if b["date"] < D:
            for r in b["players"]:
                hist[nm(r["name"])].append((b["date"], r["team"], r["opp"], r))
    # tonight's opponent for each team
    opp_of, info = {}, {}
    for e in (get_json(SB.format(D)) or {}).get("events", []):
        c = e["competitions"][0]
        ts = [str(t["team"]["id"]) for t in c["competitors"]]
        od = (c.get("odds") or [{}])[0]
        for a, b in ((ts[0], ts[1]), (ts[1], ts[0])):
            opp_of[a] = b
            info[a] = (e["shortName"], e["date"][11:16], od.get("details"))
    rows = []
    for l in open(board_path):
        s, line, names = l.strip().split("|")
        if s not in STATS:
            continue
        for who in names.split(","):
            h = sorted(hist.get(nm(who.strip()), []), key=lambda x: x[0])[-N_LAST:]
            if len(h) < 5:
                continue
            team = h[-1][1]
            if team not in opp_of:
                continue
            f_now = factors(R, team, opp_of[team], alpha)
            xs = [val(x[3], s) for x in h]
            adj = [val(x[3], s) / factors(R, x[1], x[2], alpha)[s] * f_now[s] for x in h]
            line = float(line)
            p = (sum(a > line for a in adj) + K / 2) / (len(adj) + K)
            proj = st.mean(adj)
            side = "MORE" if p >= 0.5 else "LESS"
            ok = (p >= 0.60 and proj >= line * 1.15) or (p <= 0.40 and proj <= line * 0.85)
            rows.append((abs(p - 0.5), who.strip(), s, line, side, p, proj, st.mean(xs), st.mean(x[3]["min"] for x in h), f_now[s], info[team], ok, xs))
    rows.sort(key=lambda r: (-r[11], -r[0]))
    print("| pick | prop | adjusted P | adj. projection | raw avg | min | tonight factor | game | last games |")
    print("|---|---|---|---|---|---|---|---|---|")
    for _, who, s, line, side, p, proj, raw, mins, f, inf, ok, xs in rows[:40]:
        flag = "✅" if ok else ""
        pr = p if side == "MORE" else 1 - p
        print(f"| {flag} {who} {side} | {s} {line} | {100 * pr:.0f}% | {proj:.1f} | {raw:.1f} | {mins:.0f} | {f:.2f} | {inf[0]} {inf[1]}Z {inf[2]} | {[int(x) for x in xs]} |")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
