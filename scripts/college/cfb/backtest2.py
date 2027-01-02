#!/usr/bin/env python3
"""Walk-forward backtest of the v2 efficiency model against closing lines. Writes backtest2.md and data/v2_params.json.

Protocol (no look-ahead):
  * 2025 is the tuning season: ratings for week w use only 2025 games before week w (prior = 2024 final).
    Hyperparameters (lam, rho), the feature weights and the betting thresholds are all chosen on 2025.
  * 2026 is the test season, graded once with everything frozen (prior = 2025 final).
Bets graded at -110 (breakeven 52.38%).
"""
import json, math, os

import model as M
import model2 as V

HERE = os.path.dirname(os.path.abspath(__file__))
BE = 110 / 210


def wilson(k, n, z=1.96):
    if not n:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = p + z * z / (2 * n)
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (100 * (c - h) / d, 100 * (c + h) / d)


def score(wf, w):
    recs = []
    for r in wf:
        g = r["game"]
        ph = sum(a * b for a, b in zip(w, r["fh"]))
        pa = sum(a * b for a, b in zip(w, r["fa"]))
        sp, tot = M.home_spread(g), M.total_line(g)
        recs.append({"id": g["id"], "week": g["week"], "p4": M.is_p4(g, "home") and M.is_p4(g, "away"),
                     "margin": ph - pa, "total": ph + pa, "act_m": r["ph"] - r["pa"], "act_t": r["ph"] + r["pa"],
                     "line_m": None if sp is None else -sp, "line_t": tot})
    return recs


def grade(recs, kind, thr, seg="all"):
    w = l = p = 0
    for r in recs:
        if seg == "p4" and not r["p4"]:
            continue
        line = r["line_m"] if kind == "spread" else r["line_t"]
        if line is None:
            continue
        model = r["margin"] if kind == "spread" else r["total"]
        act = r["act_m"] if kind == "spread" else r["act_t"]
        edge = model - line
        if abs(edge) < thr:
            continue
        res = (act - line) * (1 if edge > 0 else -1)
        if res > 0:
            w += 1
        elif res < 0:
            l += 1
        else:
            p += 1
    n = w + l
    roi = (w * (100 / 110) - l) / (w + l + p) * 100 if (w + l + p) else 0.0
    return w, l, p, roi


def mae(recs, kind):
    a = b = c = n = 0
    for r in recs:
        line = r["line_m"] if kind == "spread" else r["line_t"]
        if line is None:
            continue
        model = r["margin"] if kind == "spread" else r["total"]
        act = r["act_m"] if kind == "spread" else r["act_t"]
        a += abs(model - act); b += abs(line - act); c += abs(model - line); n += 1
    return (a / n, b / n, c / n, n) if n else (0, 0, 0, 0)


def slope(recs, kind):
    xs, ys = [], []
    for r in recs:
        line = r["line_m"] if kind == "spread" else r["line_t"]
        if line is None:
            continue
        model = r["margin"] if kind == "spread" else r["total"]
        act = r["act_m"] if kind == "spread" else r["act_t"]
        xs.append(model - line); ys.append(act - line)
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    resid = [y - my - b * (x - mx) for x, y in zip(xs, ys)]
    se = math.sqrt(sum(e * e for e in resid) / (n - 2) / sxx)
    return b, se, n


def main():
    prior24 = V.fit(V.load(2024)[1], None, V.DEFAULT["lam"], 0.0)
    best = None
    grid = [{"lam": lam, "rho": rho} for lam in (3.0, 6.0, 12.0) for rho in (0.4, 0.6, 0.8)]
    tune = []
    for P in grid:
        wf = V.walk_forward(2025, prior24, P, weeks=range(4, 16))
        w = V.fit_weights(wf)
        recs = score(wf, w)
        m = mae([r for r in recs if r["week"] >= 5], "spread")[0]
        t = mae([r for r in recs if r["week"] >= 5], "total")[0]
        tune.append((P, m, t, w))
        print("tune", P, f"margin MAE {m:.2f}  total MAE {t:.2f}", [round(x, 4) for x in w], flush=True)
        if best is None or m + t < best[1] + best[2]:
            best = (P, m, t, w, recs)
    P, _, _, w, recs25 = best
    sel = [r for r in recs25 if r["week"] >= 5]

    # thresholds picked on 2025
    picks = {}
    for kind in ("spread", "total"):
        bestr = None
        for seg in ("all", "p4"):
            for thr in (0, 2, 3, 4, 5, 6, 7):
                W, L, Pu, roi = grade(sel, kind, thr, seg)
                if W + L >= 60 and (bestr is None or roi > bestr[3]):
                    bestr = (seg, thr, W + L, roi)
        picks[kind] = bestr

    # test season 2026
    _, rows25, _ = V.load(2025)
    prior25 = V.fit(rows25, prior24, P["lam"], P["rho"])
    wf26 = V.walk_forward(2026, prior25, P, weeks=range(5, 14))
    recs26 = score(wf26, w)
    json.dump({"params": P, "weights": w, "rules": picks}, open(os.path.join(V.DATA, "v2_params.json"), "w"), indent=1)

    L = ["# CFB v2 (efficiency model) backtest", "",
         "Walk-forward, no look-ahead. Tuning season 2025 (weeks 5-15): hyperparameters, feature weights and bet thresholds. "
         "Test season 2026 (weeks 5-13), graded once with everything frozen. FBS vs FBS only. Bets at -110 (breakeven 52.38%).", "",
         f"* Chosen params: `{P}`", f"* Feature weights (pts = w0 + w1*expected yards + w2*points rating): `{[round(x, 4) for x in w]}`", "",
         "## Tuning grid (2025)", "", "| lam | rho | margin MAE | total MAE |", "|---|---|---|---|"]
    for Pg, m, t, _ in tune:
        L.append(f"| {Pg['lam']} | {Pg['rho']} | {m:.2f} | {t:.2f} |")
    for kind in ("spread", "total"):
        L += ["", f"## {kind.title()}s", "", "| period | games | model vs actual | line vs actual | model vs line |", "|---|---|---|---|---|"]
        for name, rs in (("2025 wk 5-15 (tuning)", sel), ("2026 wk 5-13 (test)", recs26)):
            a, b, c, n = mae(rs, kind)
            L.append(f"| {name} | {n} | {a:.2f} | {b:.2f} | {c:.2f} |")
        for name, rs in (("2025", sel), ("2026", recs26)):
            b, se, n = slope(rs, kind)
            L.append(f"\n* {name}: slope of (actual - line) on (model - line) = {b:+.3f} (SE {se:.3f}, n={n})")
        L += ["", "| period | segment | \\|model-line\\| >= | bets | W-L-P | win% [95% CI] | ROI |", "|---|---|---|---|---|---|---|"]
        for name, rs in (("2025 (tuning)", sel), ("2026 (test)", recs26)):
            for seg in ("all", "p4"):
                for thr in (0, 3, 5, 7):
                    W, Lo, Pu, roi = grade(rs, kind, thr, seg)
                    lo, hi = wilson(W, W + Lo)
                    pct = 100 * W / (W + Lo) if W + Lo else 0
                    L.append(f"| {name} | {seg} | {thr} | {W + Lo + Pu} | {W}-{Lo}-{Pu} | {pct:.1f}% [{lo:.1f}, {hi:.1f}] | {roi:+.1f}% |")
        seg, thr, n, roi = picks[kind]
        W, Lo, Pu, roi26 = grade(recs26, kind, thr, seg)
        lo, hi = wilson(W, W + Lo)
        verdict = "EDGE" if lo > 100 * BE else "NO EDGE"
        L += ["", f"**Frozen rule ({kind}):** segment `{seg}`, |model-line| >= {thr} (2025: {n} bets, ROI {roi:+.1f}%). "
              f"2026 test: {W}-{Lo}-{Pu}, win {100 * W / max(1, W + Lo):.1f}% [{lo:.1f}, {hi:.1f}], ROI {roi26:+.1f}% -> **{verdict}**"]
    open(os.path.join(HERE, "backtest2.md"), "w").write("\n".join(L) + "\n")
    print("\n".join(L[-40:]))


if __name__ == "__main__":
    main()
