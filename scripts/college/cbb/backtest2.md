# CBB v2 (efficiency + tempo) backtest

Walk-forward, no look-ahead: ratings for date D use only 2026-27 games before D, shrunk toward 2025-26 final ratings (5762 prior-season games). Tuning dates 20261108-20261120: hyperparameters, total recalibration (actual = a + b*model) and bet thresholds. Test dates 20261121-20261130: graded once, frozen. DraftKings closing lines. -110 juice.

* Chosen params `{'lam': 4.0, 'rho': 1.0}`; total recalibration a=55.08, b=0.630

## Tuning grid

| lam | rho | margin MAE | total MAE (calibrated) |
|---|---|---|---|
| 1.0 | 0.7 | 11.12 | 13.72 |
| 1.0 | 0.85 | 11.08 | 13.70 |
| 1.0 | 1.0 | 11.08 | 13.68 |
| 2.0 | 0.7 | 10.88 | 13.60 |
| 2.0 | 0.85 | 10.77 | 13.58 |
| 2.0 | 1.0 | 10.76 | 13.57 |
| 4.0 | 0.7 | 10.95 | 13.56 |
| 4.0 | 0.85 | 10.80 | 13.56 |
| 4.0 | 1.0 | 10.72 | 13.57 |
| 8.0 | 0.7 | 11.36 | 13.58 |
| 8.0 | 0.85 | 11.16 | 13.60 |
| 8.0 | 1.0 | 11.02 | 13.63 |

## Spreads

| period | games | model vs actual | line vs actual |
|---|---|---|---|
| tuning | 552 | 10.72 | 9.68 |
| test | 426 | 10.07 | 9.58 |

* tuning: slope of (actual - line) on (model - line) = -0.199 (SE 0.110, n=552)

* test: slope of (actual - line) on (model - line) = -0.149 (SE 0.176, n=426)

| period | \|model-line\| >= | bets | W-L-P | win% [95% CI] | ROI |
|---|---|---|---|---|---|
| tuning | 0 | 552 | 267-285-0 | 48.4% [44.2, 52.5] | -7.7% |
| tuning | 3 | 297 | 129-168-0 | 43.4% [37.9, 49.1] | -17.1% |
| tuning | 5 | 163 | 56-107-0 | 34.4% [27.5, 41.9] | -34.4% |
| tuning | 8 | 41 | 15-26-0 | 36.6% [23.6, 51.9] | -30.2% |
| test | 0 | 426 | 206-220-0 | 48.4% [43.6, 53.1] | -7.7% |
| test | 3 | 138 | 63-75-0 | 45.7% [37.6, 54.0] | -12.8% |
| test | 5 | 60 | 29-31-0 | 48.3% [36.2, 60.7] | -7.7% |
| test | 8 | 8 | 2-6-0 | 25.0% [7.1, 59.1] | -52.3% |

**Frozen rule (spread):** |model-line| >= 0 (tuning: 552 bets, ROI -7.7%). Test: 206-220-0, win 48.4% [43.6, 53.1], ROI -7.7% -> **NO EDGE**

## Totals

| period | games | model vs actual | line vs actual |
|---|---|---|---|
| tuning | 552 | 13.57 | 12.99 |
| test | 426 | 14.09 | 13.35 |

* tuning: slope of (actual - line) on (model - line) = +0.046 (SE 0.138, n=552)

* test: slope of (actual - line) on (model - line) = -0.011 (SE 0.166, n=426)

| period | \|model-line\| >= | bets | W-L-P | win% [95% CI] | ROI |
|---|---|---|---|---|---|
| tuning | 0 | 552 | 288-264-0 | 52.2% [48.0, 56.3] | -0.4% |
| tuning | 3 | 306 | 158-148-0 | 51.6% [46.0, 57.2] | -1.4% |
| tuning | 5 | 175 | 90-85-0 | 51.4% [44.1, 58.7] | -1.8% |
| tuning | 8 | 61 | 30-31-0 | 49.2% [37.1, 61.4] | -6.1% |
| test | 0 | 426 | 222-204-0 | 52.1% [47.4, 56.8] | -0.5% |
| test | 3 | 262 | 133-129-0 | 50.8% [44.7, 56.8] | -3.1% |
| test | 5 | 149 | 72-77-0 | 48.3% [40.4, 56.3] | -7.7% |
| test | 8 | 57 | 27-30-0 | 47.4% [35.0, 60.1] | -9.6% |

**Frozen rule (total):** |model-line| >= 6 (tuning: 130 bets, ROI +4.3%). Test: 51-65-0, win 44.0% [35.3, 53.0], ROI -16.1% -> **NO EDGE**
