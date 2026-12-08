#!/usr/bin/env python3
"""Walk-forward backtest of the CBB v2 efficiency model vs DraftKings closing lines.

Ratings for date D are fit only on current-season games before D, shrunk toward last season's final
ratings. Tuning half (hyperparameters, total recalibration, bet thresholds): TUNE dates. Test half:
TEST dates, graded once with everything frozen. Bets at -110 (breakeven 52.38%).
Writes backtest2.md and data/v2_params.json.
"""
import json, math, os, sys

import model2 as V

HERE = os.path.dirname(os.path.abspath(__file__))
TUNE = ("20261108", "20261120")
TEST = ("20261121", "20261130")
BE = 110 / 210


def wilson(k, n, z=1.96):
    if not n:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = p + z * z / (2 * n)
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (100 * (c - h) / d, 100 * (c + h) / d)


def walk(cur, prior, P, start, end, odds=None):
    dates = sorted({g["date"] for g in cur if start <= g["date"] <= end})
    out = []
    for D in dates:
        train = [g for g in cur if g["date"] < D]
        R = V.fit(train, prior, P["lam"], P["rho"], odds=odds, mkt_w=P.get("mkt_w", 0.0), half_life=P.get("half_life"), ref=D)
        for g in cur:
            if g["date"] == D:
                m, t, p = V.predict(R, g)
                out.append({"id": g["id"], "date": D, "margin": m, "total": t, "act_m": g["home_score"] - g["away_score"],
                            "act_t": g["home_score"] + g["away_score"]})
    return out


def attach(recs, odds):
    for r in recs:
        o = odds.get(r["id"]) or {}
        sp = o.get("spread_home_close")
        r["line_m"] = None if sp is None else -sp
        r["line_t"] = o.get("total_close")
        so = o.get("spread_home_open")
        r["open_m"] = None if so is None else -so
        r["open_t"] = o.get("total_open")
    return recs


def L_(r, kind):
    base = kind.replace("_open", "")
    key = ("open_" if kind.endswith("_open") else "line_") + ("m" if base == "spread" else "t")
    return r.get(key)


def mae(recs, kind, cal=(0.0, 1.0)):
    a = b = n = 0
    for r in recs:
        line = L_(r, kind)
        if line is None:
            continue
        model = r["margin"] if kind.startswith("spread") else cal[0] + cal[1] * r["total"]
        act = r["act_m"] if kind.startswith("spread") else r["act_t"]
        a += abs(model - act); b += abs(line - act); n += 1
    return (a / n, b / n, n) if n else (0, 0, 0)


def grade(recs, kind, thr, cal=(0.0, 1.0)):
    w = l = p = 0
    for r in recs:
        line = L_(r, kind)
        if line is None:
            continue
        model = r["margin"] if kind.startswith("spread") else cal[0] + cal[1] * r["total"]
        act = r["act_m"] if kind.startswith("spread") else r["act_t"]
        e = model - line
        if abs(e) < thr:
            continue
        res = (act - line) * (1 if e > 0 else -1)
        w, l, p = (w + 1, l, p) if res > 0 else ((w, l + 1, p) if res < 0 else (w, l, p + 1))
    roi = (w * 100 / 110 - l) / (w + l + p) * 100 if w + l + p else 0.0
    return w, l, p, roi


def slope(recs, kind, cal=(0.0, 1.0)):
    xs, ys = [], []
    for r in recs:
        line = L_(r, kind)
        if line is None:
            continue
        model = r["margin"] if kind.startswith("spread") else cal[0] + cal[1] * r["total"]
        xs.append(model - line); ys.append((r["act_m"] if kind.startswith("spread") else r["act_t"]) - line)
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    se = math.sqrt(sum((y - my - b * (x - mx)) ** 2 for x, y in zip(xs, ys)) / (n - 2) / sxx)
    return b, se, n


def linfit(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return my - b * mx, b


def main():
    prev = V.load(2026)
    cur = V.load(2027)
    odds = json.load(open(os.path.join(V.DATA, "odds.json")))
    print(f"prior season games {len(prev)}, current {len(cur)}", flush=True)
    grid = [{"lam": lam, "rho": rho, "mkt_w": mw, "half_life": hl}
            for lam in (2.0, 4.0) for rho in (0.85, 1.0) for mw in (0.0, 0.5, 1.0, 2.0, 4.0) for hl in (None, 21)]
    prior_cache = {}
    tune = []
    best = None
    for P in grid:
        if P["lam"] not in prior_cache:
            prior_cache[P["lam"]] = V.fit(prev, None, P["lam"], 0.0)
        recs = attach(walk(cur, prior_cache[P["lam"]], P, *TUNE, odds=odds), odds)
        lined = [r for r in recs if r["line_t"] is not None]
        cal = linfit([r["total"] for r in lined], [r["act_t"] for r in lined])
        m, t = mae(recs, "spread")[0], mae(recs, "total", cal)[0]
        tune.append((P, m, t, cal))
        print("tune", P, f"margin MAE {m:.2f} total MAE {t:.2f} cal {cal[0]:.1f}+{cal[1]:.3f}x", flush=True)
        if best is None or m + t < best[1] + best[2]:
            best = (P, m, t, cal, recs)
    P, _, _, cal, recs_t = best
    rules = {}
    for kind in ("spread", "total", "spread_open", "total_open"):
        c = cal if kind.startswith("total") else (0.0, 1.0)
        bestr = None
        for thr in (0, 2, 3, 4, 5, 6, 8):
            W, L, Pu, roi = grade(recs_t, kind, thr, c)
            if W + L >= 40 and (bestr is None or roi > bestr[2]):
                bestr = (thr, W + L, roi)
        rules[kind] = bestr
    recs_x = attach(walk(cur, prior_cache[P["lam"]], P, *TEST, odds=odds), odds)
    json.dump({"params": P, "total_cal": cal, "rules": rules}, open(os.path.join(V.DATA, "v2_params.json"), "w"), indent=1)

    L = ["# CBB v2 (efficiency + tempo) backtest", "",
         f"Walk-forward, no look-ahead: ratings for date D use only 2026-27 games before D, shrunk toward 2025-26 final ratings "
         f"({len(prev)} prior-season games). Tuning dates {TUNE[0]}-{TUNE[1]}: hyperparameters, total recalibration "
         f"(actual = a + b*model) and bet thresholds. Test dates {TEST[0]}-{TEST[1]}: graded once, frozen. DraftKings closing lines. -110 juice.", "",
         f"* Chosen params `{P}`; total recalibration a={cal[0]:.2f}, b={cal[1]:.3f}", "",
         "## Tuning grid", "", "| lam | rho | market weight | half-life (days) | margin MAE | total MAE (calibrated) |", "|---|---|---|---|---|---|"]
    L += [f"| {p['lam']} | {p['rho']} | {p['mkt_w']} | {p['half_life'] or '-'} | {m:.2f} | {t:.2f} |" for p, m, t, _ in tune]
    for kind in ("spread", "total", "spread_open", "total_open"):
        if kind.endswith("_open"):
            L += ["", f"### vs OPENING lines ({kind})"]
        c = cal if kind.startswith("total") else (0.0, 1.0)
        L += ["", f"## {kind.replace('_', ' vs ').title()}", "", "| period | games | model vs actual | line vs actual |", "|---|---|---|---|"]
        for name, rs in (("tuning", recs_t), ("test", recs_x)):
            a, b, n = mae(rs, kind, c)
            L.append(f"| {name} | {n} | {a:.2f} | {b:.2f} |")
        for name, rs in (("tuning", recs_t), ("test", recs_x)):
            b, se, n = slope(rs, kind, c)
            L.append(f"\n* {name}: slope of (actual - line) on (model - line) = {b:+.3f} (SE {se:.3f}, n={n})")
        L += ["", "| period | \\|model-line\\| >= | bets | W-L-P | win% [95% CI] | ROI |", "|---|---|---|---|---|---|"]
        for name, rs in (("tuning", recs_t), ("test", recs_x)):
            for thr in (0, 3, 5, 8):
                W, Lo, Pu, roi = grade(rs, kind, thr, c)
                lo, hi = wilson(W, W + Lo)
                L.append(f"| {name} | {thr} | {W + Lo + Pu} | {W}-{Lo}-{Pu} | {100 * W / max(1, W + Lo):.1f}% [{lo:.1f}, {hi:.1f}] | {roi:+.1f}% |")
        if kind not in rules:
            continue
        thr, n, roi = rules[kind]
        W, Lo, Pu, roi_x = grade(recs_x, kind, thr, c)
        lo, hi = wilson(W, W + Lo)
        L += ["", f"**Frozen rule ({kind}):** |model-line| >= {thr} (tuning: {n} bets, ROI {roi:+.1f}%). Test: {W}-{Lo}-{Pu}, "
              f"win {100 * W / max(1, W + Lo):.1f}% [{lo:.1f}, {hi:.1f}], ROI {roi_x:+.1f}% -> **{'EDGE' if lo > 100 * BE else 'NO EDGE'}**"]
    open(os.path.join(HERE, "backtest2.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L))


if __name__ == "__main__":
    main()
