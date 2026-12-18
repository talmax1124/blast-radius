#!/usr/bin/env python3
"""CBB v2: opponent-adjusted efficiency + tempo model (pure Python stdlib).

v1 (model.py) rates teams on final scores. v2 rates them per possession, the way serious college
basketball ratings do:

    possessions (per team)  = FGA - OREB + TO + 0.475 * FTA     (game pace = mean of both teams)
    offense efficiency      = 100 * points / possessions

    efficiency  eff_team = mu + h * loc + o[team] - d[opp]       loc = +1 home, -1 away, 0 neutral
    pace        poss     = mu_p + t[home] + t[away]

Ratings are ridge-shrunk toward rho * last season's final rating. A game prediction is
    pts_home = eff_home * poss / 100,  pts_away = eff_away * poss / 100.
"""
import collections, json, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
EFF_CAP = (40.0, 170.0)  # clamp single-game efficiencies (garbage-time blowouts, data glitches)


def poss_of(b):
    return b["fga"] - b["oreb"] + b["to"] + 0.475 * b["fta"]


_D1 = {}


def d1_set(season=2026, min_games=10):
    """Regular D-I members, from a full season's schedule (non-D-I schools play only a few D-I games)."""
    if season not in _D1:
        games = json.load(open(os.path.join(DATA, f"games_{season}.json")))
        c = collections.Counter()
        for gs in games.values():
            for g in gs:
                if g.get("completed"):
                    c[g["home_id"]] += 1
                    c[g["away_id"]] += 1
        _D1[season] = {t for t, n in c.items() if n >= min_games}
    return _D1[season]


def load(season, d1=None):
    """Completed D-I vs D-I games with box stats -> list of dicts with per-game possessions and efficiencies.
    Games against non-D-I schools are dropped (they are nearly all home "buy" games and inflate home court)."""
    d1 = d1 if d1 is not None else d1_set()
    games = json.load(open(os.path.join(DATA, f"games_{season}.json")))
    box = json.load(open(os.path.join(DATA, f"box_{season}.json")))
    out = []
    for day, gs in games.items():
        for g in gs:
            if not g.get("completed") or g["home_score"] is None:
                continue
            if g["home_id"] not in d1 or g["away_id"] not in d1:
                continue
            b = box.get(g["id"])
            if not b or g["home_id"] not in b or g["away_id"] not in b:
                continue
            ph, pa = poss_of(b[g["home_id"]]), poss_of(b[g["away_id"]])
            poss = (ph + pa) / 2.0
            if poss < 45 or poss > 110:
                continue
            cl = lambda x: max(EFF_CAP[0], min(EFF_CAP[1], x))
            out.append(dict(g, poss=poss, eff_h=cl(100.0 * g["home_score"] / poss), eff_a=cl(100.0 * g["away_score"] / poss)))
    out.sort(key=lambda g: g["date"])
    return out


def solve(rows, n, pen, prior, iters=300, tol=1e-9):
    """Ridge via conjugate gradient. rows: (list[(idx,val)], y)."""
    A = [collections.defaultdict(float) for _ in range(n)]
    b = [pen[i] * prior[i] for i in range(n)]
    for i in range(n):
        A[i][i] += pen[i]
    for row in rows:
        xs, y = row[0], row[1]
        w = row[2] if len(row) > 2 else 1.0
        for i, vi in xs:
            b[i] += w * vi * y
            for j, vj in xs:
                A[i][j] += w * vi * vj
    A = [list(d.items()) for d in A]
    mv = lambda v: [sum(a * v[j] for j, a in r) for r in A]
    x = list(prior)
    r = [bi - ai for bi, ai in zip(b, mv(x))]
    p = r[:]
    rr = sum(v * v for v in r)
    bn = math.sqrt(sum(v * v for v in b)) or 1.0
    for _ in range(iters):
        Ap = mv(p)
        pAp = sum(pi * ai for pi, ai in zip(p, Ap))
        if pAp <= 0:
            break
        a = rr / pAp
        x = [xi + a * pi for xi, pi in zip(x, p)]
        r = [ri - a * ai for ri, ai in zip(r, Ap)]
        rr2 = sum(v * v for v in r)
        if math.sqrt(rr2) / bn < tol:
            break
        p = [ri + (rr2 / rr) * pi for ri, pi in zip(r, p)]
        rr = rr2
    return x


NON_D1 = -12.0  # prior offense/defense for teams that are not regular D-I members (efficiency points)


def d1_teams(games, min_games=8):
    c = collections.Counter()
    for g in games:
        c[g["home_id"]] += 1
        c[g["away_id"]] += 1
    return {t for t, n in c.items() if n >= min_games}


def _age_days(a, b):
    import datetime as dt
    da = dt.date(int(a[:4]), int(a[4:6]), int(a[6:]))
    db = dt.date(int(b[:4]), int(b[4:6]), int(b[6:]))
    return (db - da).days


def fit(games, prior=None, lam=10.0, rho=0.7, d1=None, odds=None, mkt_w=0.0, half_life=None, ref=None):
    """Returns ratings dict: mu, h, o{t}, d{t}, mu_p, t{t}. Teams outside `d1` start at NON_D1.

    odds/mkt_w: each past game's DraftKings closing spread and total are added as extra observations of
      the home-minus-away and home-plus-away efficiency (weight mkt_w), so the ratings also absorb what the
      market knew (transfers, injuries, lineup news) when it priced those games.
    half_life: down-weight older games (days before `ref`, a YYYYMMDD date)."""
    d1 = d1 if d1 is not None else d1_teams(games)
    ref = ref or max((g["date"] for g in games), default=None)
    wt = (lambda g: 0.5 ** (_age_days(g["date"], ref) / half_life)) if half_life and ref else (lambda g: 1.0)
    teams = sorted({g["home_id"] for g in games} | {g["away_id"] for g in games} | set((prior or {}).get("o", {})))
    idx = {t: i for i, t in enumerate(teams)}
    T = len(teams)
    # efficiency: o (0..T-1), d (T..2T-1), mu, h
    n = 2 * T + 2
    MU, H = 2 * T, 2 * T + 1
    rows = []
    for g in games:
        loc = 0 if g["neutral"] else 1
        w = wt(g)
        hi, ai = idx[g["home_id"]], idx[g["away_id"]]
        rows.append(([(hi, 1.0), (T + ai, -1.0), (MU, 1.0)] + ([(H, 1.0)] if loc else []), g["eff_h"], w))
        rows.append(([(ai, 1.0), (T + hi, -1.0), (MU, 1.0)] + ([(H, -1.0)] if loc else []), g["eff_a"], w))
        o = (odds or {}).get(g["id"]) if mkt_w else None
        if o and o.get("spread_home_close") is not None:
            rows.append(([(hi, 1.0), (T + ai, -1.0), (ai, -1.0), (T + hi, 1.0)] + ([(H, 2.0)] if loc else []),
                         100.0 * -o["spread_home_close"] / g["poss"], w * mkt_w))
        if o and o.get("total_close") is not None:
            rows.append(([(hi, 1.0), (T + ai, -1.0), (ai, 1.0), (T + hi, -1.0), (MU, 2.0)], 100.0 * o["total_close"] / g["poss"], w * mkt_w))
    pr = [0.0] * n
    pen = [lam] * n
    pen[MU] = pen[H] = 1e-6
    pr[MU], pr[H] = 104.0, 1.8
    for t, i in idx.items():
        if prior and t in prior["o"]:
            pr[i] = rho * prior["o"][t]
            pr[T + i] = rho * prior["d"][t]
        elif t not in d1:
            pr[i] = pr[T + i] = NON_D1
    x = solve(rows, n, pen, pr)
    # pace: t (0..T-1), mu_p
    n2 = T + 1
    rows2 = [([(idx[g["home_id"]], 1.0), (idx[g["away_id"]], 1.0), (T, 1.0)], g["poss"], wt(g)) for g in games]
    pr2 = [0.0] * n2
    pen2 = [lam] * n2
    pen2[T] = 1e-6
    pr2[T] = 68.0
    if prior:
        for t, i in idx.items():
            pr2[i] = rho * prior["t"].get(t, 0.0)
    y = solve(rows2, n2, pen2, pr2)
    R = {"mu": x[MU], "h": x[H], "o": {t: x[i] for t, i in idx.items()}, "d": {t: x[T + i] for t, i in idx.items()},
         "mu_p": y[T], "t": {t: y[i] for t, i in idx.items()}}
    # teams never seen (mostly non-D-I): start them well below average
    R["o_new"], R["d_new"] = -12.0, -12.0
    return R


def predict(R, g):
    """(home margin, total, possessions)."""
    loc = 0 if g["neutral"] else 1
    o = lambda t: R["o"].get(t, R.get("o_new", 0.0))
    d = lambda t: R["d"].get(t, R.get("d_new", 0.0))
    poss = R["mu_p"] + R["t"].get(g["home_id"], 0.0) + R["t"].get(g["away_id"], 0.0)
    eh = R["mu"] + R["h"] * loc + o(g["home_id"]) - d(g["away_id"])
    ea = R["mu"] - R["h"] * loc + o(g["away_id"]) - d(g["home_id"])
    ph, pa = eh * poss / 100.0, ea * poss / 100.0
    return ph - pa, ph + pa, poss
