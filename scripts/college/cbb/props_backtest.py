#!/usr/bin/env python3
"""Replay test for CBB player props: raw last-8 logs vs opponent/pace-adjusted projections.

No historical prop lines exist in our data, so each test uses a line near the player's recent average,
the way Chalkboard sets them: line = floor(mean of last 8) + 0.5. For every player-game from
START onward (player has 6+ prior games averaging 20+ minutes), with team ratings fit only on games
before that date, compare:

  raw      P(over) = hits / n over the last 8 (what we used on Dec 1)
  shrunk   P(over) = (hits + K/2) / (n + K)
  adjusted each past game is scaled by that night's opponent defense and pace (from model2 ratings),
           re-projected to tonight's opponent, then P(over) = share of adjusted games over the line, shrunk

Writes props_backtest.md and data/props_params.json (chosen K and exponents).
"""
import collections, json, math, os, statistics as st

import model2 as V

HERE = os.path.dirname(os.path.abspath(__file__))
START = "20261115"
STATS = ("pts", "reb", "ast", "threes", "pra", "ar")
N_LAST = 8
KS = (0.70, 0.85, 1.00, 1.15)


def val(r, s):
    if s == "pra":
        return r["pts"] + r["reb"] + r["ast"]
    if s == "ar":
        return r["ast"] + r["reb"]
    return r[s]


def factors(R, team, opp, alpha):
    """Multiplier on a player's stat line for facing `opp` (defense) at the game pace of team vs opp."""
    mu, mu_p = R["mu"], R["mu_p"]
    d = R["d"].get(opp, R.get("d_new", 0.0))
    pace = (mu_p + R["t"].get(team, 0.0) + R["t"].get(opp, 0.0)) / mu_p
    eff = (mu - d) / mu
    return {"pts": eff * pace, "reb": pace * eff ** alpha, "ast": pace * eff ** alpha, "threes": eff * pace,
            "pra": eff * pace, "ar": pace * eff ** alpha}


def brier(ps, ys):
    return sum((p - y) ** 2 for p, y in zip(ps, ys)) / len(ys)


def logloss(ps, ys):
    e = 1e-6
    return -sum(y * math.log(max(e, p)) + (1 - y) * math.log(max(e, 1 - p)) for p, y in zip(ps, ys)) / len(ys)


def main():
    cfg = json.load(open(os.path.join(V.DATA, "v2_params.json")))
    P = cfg["params"]
    odds = json.load(open(os.path.join(V.DATA, "odds.json")))
    games = V.load(2027)
    R0 = V.fit(V.load(2026), None, P["lam"], 0.0)
    pbox = json.load(open(os.path.join(V.DATA, "pbox_2027.json")))
    hist = collections.defaultdict(list)  # player id -> [(date, team, opp, row)]
    for gid, b in pbox.items():
        for r in b["players"]:
            hist[r["id"]].append((b["date"], r["team"], r["opp"], r))
    for v in hist.values():
        v.sort(key=lambda x: x[0])
    dates = sorted({b["date"] for b in pbox.values() if b["date"] >= START})
    ratings = {}
    for D in dates:
        ratings[D] = V.fit([g for g in games if g["date"] < D], R0, P["lam"], P["rho"], odds=odds,
                           mkt_w=P.get("mkt_w", 0.0), half_life=P.get("half_life"), ref=D)
    print("ratings fit for", len(dates), "dates", flush=True)

    recs = []
    for pid, h in hist.items():
        for i, (D, team, opp, row) in enumerate(h):
            if D < START:
                continue
            prior = [x for x in h[:i] if x[0] < D][-N_LAST:]
            if len(prior) < 6 or st.mean(x[3]["min"] for x in prior) < 20:
                continue
            R = ratings[D]
            recs.append({"pid": pid, "D": D, "team": team, "opp": opp, "row": row, "prior": prior, "R": R})
    print("player-games", len(recs), flush=True)

    def evaluate(K, alpha):
        out = collections.defaultdict(list)
        for rc in recs:
            R = rc["R"]
            f_now = factors(R, rc["team"], rc["opp"], alpha)
            for s in STATS:
                xs = [val(x[3], s) for x in rc["prior"]]
                n = len(xs)
                adj = [val(x[3], s) / factors(R, x[1], x[2], alpha)[s] * f_now[s] for x in rc["prior"]]
                proj = st.mean(adj)
                for line in sorted({math.floor(k * st.mean(xs)) + 0.5 for k in rc.get("ks", KS)}):
                    y = 1.0 if val(rc["row"], s) > line else 0.0
                    hits = sum(x > line for x in xs)
                    ah = sum(a > line for a in adj)
                    out[s].append({"y": y, "raw": hits / n, "shr": (hits + K / 2) / (n + K), "adj": (ah + K / 2) / (n + K),
                                   "proj": proj, "line": line, "rawmean": st.mean(xs), "act": val(rc["row"], s),
                                   "f_rel": f_now[s], "hits": hits, "n": n, "name": rc["row"]["name"], "D": rc["D"]})
        return out

    best = None
    for K in (4, 8, 12, 16):
        for alpha in (0.0, 0.5, 1.0):
            out = evaluate(K, alpha)
            allr = [r for s in STATS for r in out[s]]
            b = brier([r["adj"] for r in allr], [r["y"] for r in allr])
            if best is None or b < best[0]:
                best = (b, K, alpha, out)
            print(f"K={K} alpha={alpha}: adjusted Brier {b:.4f}", flush=True)
    _, K, alpha, out = best
    allr = [r for s in STATS for r in out[s]]
    ys = [r["y"] for r in allr]
    base = sum(ys) / len(ys)

    L = ["# CBB player props replay test", "",
         f"Player-games from {START} on ({len({(r['pid'], r['D']) for r in recs})} player-games, {len(STATS)} stats, 4 test lines each = {len(allr)} props). "
         "Test lines = floor(k x last-8 average) + 0.5 for k = 0.70, 0.85, 1.00, 1.15, so absolute hit rates of the pick rules depend on "
         "that choice; compare methods, not levels. The Dec 1 section uses real Chalkboard lines. Team ratings for each date use only earlier games.", "",
         f"Chosen shrinkage K={K}, rebound/assist opponent exponent alpha={alpha}. Overall over rate {100 * base:.1f}%.", "",
         "## Which probability is best calibrated?", "", "| method | Brier | log loss |", "|---|---|---|",
         f"| coin flip / base rate | {brier([base] * len(ys), ys):.4f} | {logloss([base] * len(ys), ys):.4f} |"]
    for k, nm in (("raw", "raw last-8 hit rate (Dec 1 method)"), ("shr", f"shrunk (K={K})"), ("adj", "opponent + pace adjusted, shrunk")):
        L.append(f"| {nm} | {brier([r[k] for r in allr], ys):.4f} | {logloss([min(.97, max(.03, r[k])) for r in allr], ys):.4f} |")

    L += ["", "## When the logs say 7/8 or 8/8 over a near-average line, how often does it hit?", "",
          "| stat | props | stated (raw) | actually hit | adjusted said |", "|---|---|---|---|---|"]
    for s in STATS + ("all",):
        rs = [r for r in (allr if s == "all" else out[s]) if r["hits"] >= 7 and r["n"] == 8 and r["line"] >= 1.5]
        if rs:
            L.append(f"| {s} | {len(rs)} | {100 * st.mean(r['raw'] for r in rs):.0f}% | **{100 * st.mean(r['y'] for r in rs):.1f}%** | {100 * st.mean(r['adj'] for r in rs):.0f}% |")

    L += ["", "## Calibration of the adjusted probability", "", "| adjusted P(over) | props | actually over |", "|---|---|---|"]
    for lo, hi in ((0, .3), (.3, .4), (.4, .5), (.5, .6), (.6, .7), (.7, 1.01)):
        rs = [r for r in allr if lo <= r["adj"] < hi]
        if rs:
            L.append(f"| {lo:.1f}-{min(hi, 1):.1f} | {len(rs)} | {100 * st.mean(r['y'] for r in rs):.1f}% |")

    L += ["", "## Does tonight's opponent matter? (actual minus raw last-8 average)", "",
          "| tonight's opponent factor | props (pts) | avg actual - raw avg | avg actual - adjusted projection |", "|---|---|---|---|"]
    for lo, hi, nm in ((0, .93, "tough (factor < 0.93)"), (.93, 1.0, "slightly tough"), (1.0, 1.07, "slightly soft"), (1.07, 9, "soft (> 1.07)")):
        rs = [r for r in out["pts"] if lo <= r["f_rel"] < hi]
        if rs:
            L.append(f"| {nm} | {len(rs)} | {st.mean(r['act'] - r['rawmean'] for r in rs):+.2f} | {st.mean(r['act'] - r['proj'] for r in rs):+.2f} |")

    L += ["", "## Pick rules", "", "| rule | picks | hit rate | 95% CI |", "|---|---|---|---|"]

    def ci(k, n):
        if not n:
            return "-"
        p = k / n
        z = 1.96
        d = 1 + z * z / n
        c = p + z * z / (2 * n)
        h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
        return f"[{100 * (c - h) / d:.1f}, {100 * (c + h) / d:.1f}]"

    rules = {
        "old: raw 7/8+ over -> MORE": lambda r: (r["hits"] >= 7 and r["n"] == 8 and r["line"] >= 1.5, 1),
        "old: raw 7/8+ over, line within 15% of average -> MORE": lambda r: (r["hits"] >= 7 and r["n"] == 8 and r["line"] >= 0.85 * r["rawmean"], 1),
        "new: adjusted >= 0.60 and projection >= line x 1.15 -> MORE": lambda r: (r["adj"] >= 0.60 and r["proj"] >= r["line"] * 1.15, 1),
        "new: adjusted <= 0.40 and projection <= line x 0.85 -> LESS": lambda r: (r["adj"] <= 0.40 and r["proj"] <= r["line"] * 0.85, 0),
        "new: adjusted >= 0.65 -> MORE": lambda r: (r["adj"] >= 0.65, 1),
        "new: adjusted <= 0.35 -> LESS": lambda r: (r["adj"] <= 0.35, 0),
    }
    for nm, fn in rules.items():
        k = n = 0
        for r in allr:
            ok, side = fn(r)
            if ok:
                n += 1
                k += int(r["y"] == side)
        L.append(f"| {nm} | {n} | {100 * k / max(1, n):.1f}% | {ci(k, n)} |")
    # ---- real lines: Dec 1 Chalkboard board
    path = os.path.join(V.DATA, "chalkboard_20261201.txt")
    if os.path.exists(path):
        import unicodedata, re
        nm = lambda x: re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", x.replace("’", "'")).encode("ascii", "ignore").decode().lower())
        key = {"pts": "pts", "reb": "reb", "ast": "ast", "threes": "threes", "pra": "pra", "ar": "ar"}
        board = []
        for l in open(path):
            stt_, line, names = l.strip().split("|")
            board += [(stt_, float(line), nm(x.strip())) for x in names.split(",") if stt_ in key]
        byname = {}
        for rc in recs:
            if rc["D"] == "20261201":
                byname[nm(rc["row"]["name"])] = rc
        real = []
        for stt_, line, who in board:
            rc = byname.get(who)
            if not rc:
                continue
            R = rc["R"]
            f_now = factors(R, rc["team"], rc["opp"], alpha)
            xs = [val(x[3], stt_) for x in rc["prior"]]
            adj = [val(x[3], stt_) / factors(R, x[1], x[2], alpha)[stt_] * f_now[stt_] for x in rc["prior"]]
            hits, ah, n = sum(x > line for x in xs), sum(a > line for a in adj), len(xs)
            real.append({"y": 1.0 if val(rc["row"], stt_) > line else 0.0, "raw": hits / n, "adj": (ah + K / 2) / (n + K),
                         "proj": st.mean(adj), "line": line, "hits": hits, "n": n, "rawmean": st.mean(xs)})
        if real:
            ry = [r["y"] for r in real]
            L += ["", f"## Real lines: Dec 1 Chalkboard board ({len(real)} props with logs)", "",
                  f"Over rate on the board: {100 * st.mean(ry):.1f}%. Raw-log Brier {brier([r['raw'] for r in real], ry):.4f}, "
                  f"adjusted Brier {brier([r['adj'] for r in real], ry):.4f}, coin flip 0.2500.", "",
                  "| rule (Dec 1 real lines) | picks | hit rate |", "|---|---|---|"]
            for nm_, fn in (("old: raw 7/8+ over -> MORE", lambda r: (r["hits"] >= 7 and r["n"] == 8, 1)),
                            ("old: raw 0-1/8 over -> LESS", lambda r: (r["hits"] <= 1 and r["n"] == 8, 0)),
                            ("new: adjusted >= 0.60 and projection >= line x 1.15 -> MORE", lambda r: (r["adj"] >= 0.60 and r["proj"] >= r["line"] * 1.15, 1)),
                            ("new: adjusted <= 0.40 and projection <= line x 0.85 -> LESS", lambda r: (r["adj"] <= 0.40 and r["proj"] <= r["line"] * 0.85, 0))):
                k = n = 0
                for r in real:
                    ok, side = fn(r)
                    if ok:
                        n += 1
                        k += int(r["y"] == side)
                L.append(f"| {nm_} | {n} | {100 * k / max(1, n):.1f}% ({k}/{n}) |")
    json.dump({"K": K, "alpha": alpha}, open(os.path.join(V.DATA, "props_params.json"), "w"))
    open(os.path.join(HERE, "props_backtest.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L))


if __name__ == "__main__":
    main()
