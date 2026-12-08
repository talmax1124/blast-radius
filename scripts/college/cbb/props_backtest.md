# CBB player props replay test

Player-games from 20261115 on (3845 player-games x 6 stats = 68056 props). Test line = floor(last-8 average) + 0.5. Team ratings for each date use only earlier games.

Chosen shrinkage K=4, rebound/assist opponent exponent alpha=1.0. Overall over rate 49.4%.

## Which probability is best calibrated?

| method | Brier | log loss |
|---|---|---|
| coin flip / base rate | 0.2500 | 0.6931 |
| raw last-8 hit rate (Dec 1 method) | 0.2466 | 0.6977 |
| shrunk (K=4) | 0.2383 | 0.6696 |
| opponent + pace adjusted, shrunk | 0.2354 | 0.6634 |

## When the logs say 7/8 or 8/8 over a near-average line, how often does it hit?

| stat | props | stated (raw) | actually hit | adjusted said |
|---|---|---|---|---|
| pts | 162 | 89% | **63.6%** | 73% |
| reb | 148 | 89% | **66.9%** | 74% |
| ast | 56 | 90% | **62.5%** | 76% |
| threes | 17 | 88% | **70.6%** | 75% |
| pra | 354 | 90% | **71.5%** | 74% |
| ar | 243 | 90% | **70.8%** | 74% |
| all | 980 | 90% | **68.8%** | 74% |

## Calibration of the adjusted probability

| adjusted P(over) | props | actually over |
|---|---|---|
| 0.0-0.3 | 2449 | 24.7% |
| 0.3-0.4 | 8182 | 32.6% |
| 0.4-0.5 | 15245 | 40.0% |
| 0.5-0.6 | 20616 | 51.4% |
| 0.6-0.7 | 13737 | 60.7% |
| 0.7-1.0 | 7827 | 67.7% |

## Does tonight's opponent matter? (actual minus raw last-8 average)

| tonight's opponent factor | props (pts) | avg actual - raw avg | avg actual - adjusted projection |
|---|---|---|---|
| tough (factor < 0.93) | 3155 | -1.53 | -0.48 |
| slightly tough | 4171 | -0.68 | -0.31 |
| slightly soft | 4141 | +0.06 | -0.18 |
| soft (> 1.07) | 3561 | +0.28 | -0.52 |

## Pick rules

| rule | picks | hit rate | 95% CI |
|---|---|---|---|
| old: raw 7/8+ over -> MORE | 980 | 68.8% | [65.8, 71.6] |
| old: raw 7/8+ over, line within 15% of average -> MORE | 39 | 51.3% | [36.2, 66.1] |
| new: adjusted >= 0.60 and projection >= line x 1.15 -> MORE | 18126 | 66.2% | [65.5, 66.9] |
| new: adjusted <= 0.40 and projection <= line x 0.85 -> LESS | 8830 | 72.6% | [71.6, 73.5] |
| new: adjusted >= 0.65 -> MORE | 10124 | 67.4% | [66.5, 68.3] |
| new: adjusted <= 0.35 -> LESS | 6959 | 70.6% | [69.6, 71.7] |

## Real lines: Dec 1 Chalkboard board (372 props with logs)

Over rate on the board: 40.6%. Raw-log Brier 0.2657, adjusted Brier 0.2483, coin flip 0.2500.

| rule (Dec 1 real lines) | picks | hit rate |
|---|---|---|
| old: raw 7/8+ over -> MORE | 6 | 16.7% (1/6) |
| old: raw 0-1/8 over -> LESS | 1 | 0.0% (0/1) |
| new: adjusted >= 0.60 and projection >= line x 1.15 -> MORE | 13 | 53.8% (7/13) |
| new: adjusted <= 0.40 and projection <= line x 0.85 -> LESS | 61 | 63.9% (39/61) |
