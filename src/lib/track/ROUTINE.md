# Practice-pick routine (NFL and NBA)

Before every game, log what we think will hit. Nothing here is placed. The aim is an honest record to learn from.

`T="node --experimental-strip-types src/lib/track/cli.ts"`

1. **Get the code.** Work on `improve-slip-math`: `git fetch origin improve-slip-math && git checkout -B improve-slip-math origin/improve-slip-math` (only with a clean tree). If its PR has merged, use a new branch from `main`.
2. **Grade first.** Run `$T grade`. For a leg marked NOT IN BOX, check whether the player was active: active with no stat is an actual of 0, inactive is `void`. Also close any open legs in `src/lib/slips/book.ts` whose game is final.
3. **Write lessons.** For each newly graded game with a miss, set `lesson` in its JSON to one sentence on why, and whether it was a bad read or bad luck. One game is not a pattern.
4. **Read the scorecard.** Run `$T score`. Change how you pick only for a market or chance band with 20+ graded legs. Where we hit less often than we say, lower the stated chance. If the market's Brier beats ours, move closer to the price.
5. **Pick every game that has not started** (`$T slate nfl` or `$T slate nba`). For each: injuries and inactives, game logs, opponent defence, spread and total, weather for outdoor NFL, and live Kalshi prices.
   - Log 4 legs per game that we would put on a 4-man. Log fewer when fewer are worth it, and say so in `note`. Never pad.
   - Touchdown legs are welcome in the NFL, as many as earn their place.
   - `p` is the honest chance: start from the price and move only for a stated reason. `why` holds the numbers behind it.
   - `price` is the cost of our side (`yes_ask` for an over, `no_ask` for an under). Leave it out when there is no market.
   - Lower receiving overs for big underdogs and teams on a backup quarterback.
6. **Log.** Write `picks.json` in the scratchpad and run `$T add picks.json`. A game that has started is refused; never backdate or edit a logged pick's side, line, `p` or `price`.
7. **Save.** Commit only the tracker and book files, then push. No force-push.
8. **Report.** Give each game's 4-man as copy-paste text, then what was graded and the running scorecard. Call nothing guaranteed. If there are no games and nothing to grade, say so in one line.

Data limits: Kalshi's public API rate-limits, so call it one request at a time, 3 to 4 seconds apart. Do not fetch PrizePicks, and do not work around a site that blocks access.
