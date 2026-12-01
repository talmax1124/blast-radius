#!/usr/bin/env python3
"""CFB v2: opponent-adjusted efficiency model (pure Python stdlib).

v1 (model.py) rates teams from final scores only. v2 rates each FBS team's offense and defense on
three box-score measures, each adjusted for the opponent and for home field:

    yards per play   ypp_team  = mu_y + h_y*home + oy[team] - dy[opp]
    tempo            plays_team = mu_p + h_p*home + op[team] + dp[opp]
    points           pts_team  = mu_s + h_s*home + os[team] - ds[opp]

Ratings are ridge-shrunk toward rho * the team's previous-season rating. A team's expected points
in a game combine expected yards (ypp x plays) with its points rating:

    pts = w0 + w1 * (ypp_hat * plays_hat) + w2 * pts_hat

The weights w are fit on the PREVIOUS season's walk-forward predictions (never on the season being
graded), so the backtest has no look-ahead. FBS-vs-FBS games only; FCS opponents are dropped.
"""
import collections, json, math, os

import model as M

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = M.DATA

METRICS = ("ypp", "plays", "pts")
SIGN = {"ypp": -1.0, "plays": 1.0, "pts": -1.0}  # defense enters as -d (allowing less is good) or +d (pace)
DEFAULT = {"lam": 6.0, "rho": 0.6}


def load(season):
    """FBS-vs-FBS completed games with box stats, as team-game rows."""
    gs, done, tier = M.load_season(season)
    box = json.load(open(os.path.join(DATA, f"box_{season}.json")))
    out = []
    for g in done:
        if tier.get(g["home_id"]) != "FBS" or tier.get(g["away_id"]) != "FBS":
            continue
        b = box.get(g["id"])
        if not b or g["home_id"] not in b or g["away_id"] not in b:
            continue
        sides = []
        for team, opp, pts, home in ((g["home_id"], g["away_id"], g["home_score"], 1), (g["away_id"], g["home_id"], g["away_score"], 0)):
            s = b[team]
            if not s["plays"]:
                break
            sides.append({"team": team, "opp": opp, "home": 0 if g["neutral"] else home, "pts": pts,
                          "ypp": s["yards"] / s["plays"], "plays": s["plays"], "to": s["turnovers"] or 0})
        if len(sides) == 2:
            out.append({"game": g, "sides": sides})
    return gs, out, tier


def fit(rows, prev=None, lam=6.0, rho=0.6):
    """rows: team-game sides. Returns {metric: {"mu","h","o":{t},"d":{t}}}."""
    teams = sorted({s["team"] for r in rows for s in r["sides"]} | set((prev or {}).get("teams", [])))
    idx = {t: i for i, t in enumerate(teams)}
    T = len(teams)
    out = {"teams": teams}
    for m in METRICS:
        n = 2 * T + 2  # o, d, mu, h
        mu_i, h_i = 2 * T, 2 * T + 1
        data = []
        for r in rows:
            for s in r["sides"]:
                xs = [(idx[s["team"]], 1.0), (T + idx[s["opp"]], SIGN[m]), (mu_i, 1.0)]
                if s["home"]:
                    xs.append((h_i, 1.0))
                data.append((xs, s[m], 1.0))
        prior = [0.0] * n
        pen = [lam] * n
        pen[mu_i] = pen[h_i] = 1e-6
        if prev and m in prev:
            for t, i in idx.items():
                prior[i] = rho * prev[m]["o"].get(t, 0.0)
                prior[T + i] = rho * prev[m]["d"].get(t, 0.0)
        x = M.solve_ridge(data, n, pen, prior)
        out[m] = {"mu": x[mu_i], "h": x[h_i], "o": {t: x[i] for t, i in idx.items()}, "d": {t: x[T + i] for t, i in idx.items()}}
    return out


def raw(R, team, opp, home):
    """Raw per-team predictions for one side: (ypp, plays, pts)."""
    def get(m):
        r = R[m]
        return r["mu"] + r["h"] * home + r["o"].get(team, 0.0) + SIGN[m] * r["d"].get(opp, 0.0)
    return get("ypp"), get("plays"), get("pts")


def features(R, team, opp, home):
    ypp, plays, pts = raw(R, team, opp, home)
    return [1.0, ypp * plays, pts]


def predict(R, w, g):
    """Home margin and total for game g (dict with home_id/away_id/neutral)."""
    home = 0 if g["neutral"] else 1
    fh = features(R, g["home_id"], g["away_id"], home)
    fa = features(R, g["away_id"], g["home_id"], 0)
    ph = sum(a * b for a, b in zip(w, fh))
    pa = sum(a * b for a, b in zip(w, fa))
    return ph - pa, ph + pa


def ols(X, y, ridge=1e-6):
    k = len(X[0])
    A = [[sum(x[i] * x[j] for x in X) + (ridge if i == j else 0.0) for j in range(k)] for i in range(k)]
    b = [sum(x[i] * yy for x, yy in zip(X, y)) for i in range(k)]
    # Gauss-Jordan
    for c in range(k):
        p = max(range(c, k), key=lambda r: abs(A[r][c]))
        A[c], A[p], b[c], b[p] = A[p], A[c], b[p], b[c]
        piv = A[c][c]
        for j in range(k):
            A[c][j] /= piv
        b[c] /= piv
        for r in range(k):
            if r != c and A[r][c]:
                f = A[r][c]
                for j in range(k):
                    A[r][j] -= f * A[c][j]
                b[r] -= f * b[c]
    return b


def final_ratings(season, params=None):
    """End-of-season ratings for a season (used as the next season's prior). Chains back one season."""
    P = dict(DEFAULT, **(params or {}))
    _, rows, _ = load(season)
    prev = None
    if os.path.exists(os.path.join(DATA, f"box_{season - 1}.json")):
        _, prows, _ = load(season - 1)
        prev = fit(prows, None, P["lam"], 0.0)
    return fit(rows, prev, P["lam"], P["rho"])


def walk_forward(season, prev, params=None, weeks=range(4, 16)):
    """For each week w: fit on weeks < w, predict week w. Yields (game, R, features_home, features_away, actual pts)."""
    P = dict(DEFAULT, **(params or {}))
    _, rows, _ = load(season)
    by_week = collections.defaultdict(list)
    for r in rows:
        by_week[r["game"]["week"]].append(r)
    out = []
    for w in weeks:
        train = [r for r in rows if r["game"]["week"] < w]
        test = by_week.get(w, [])
        if not train or not test:
            continue
        R = fit(train, prev, P["lam"], P["rho"])
        for r in test:
            g = r["game"]
            home = 0 if g["neutral"] else 1
            fh = features(R, g["home_id"], g["away_id"], home)
            fa = features(R, g["away_id"], g["home_id"], 0)
            out.append({"game": g, "fh": fh, "fa": fa, "ph": g["home_score"], "pa": g["away_score"]})
    return out


def fit_weights(wf):
    X, y = [], []
    for r in wf:
        X += [r["fh"], r["fa"]]
        y += [r["ph"], r["pa"]]
    return ols(X, y)
