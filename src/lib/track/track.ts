/**
 * Practice picks: what we think will hit in each game, logged before it starts whether or not a slip is placed.
 * Kept apart from slips/book.ts so these never count in the placed record or train the sim's trust factors.
 */

export type TrackSport = "nfl" | "nba";
export type LegResult = "open" | "hit" | "miss" | "void";

export type TrackLeg = {
  player: string;
  market: string;
  side: "over" | "under";
  /** Always a half line: "60+ yards" is over 59.5. */
  line: number;
  /** Stated chance that this side hits, 0–1. Held near the price: see MAX_OVER_PRICE. */
  p: number;
  /** Our own read before it was held near the price. Scored beside p, so a real edge can still show itself. */
  read?: number;
  /** Market cost of this side in dollars, 0–1 (a 63¢ Kalshi ask is 0.63). */
  price?: number;
  why: string;
  actual: number | null;
  result: LegResult;
};

export type TrackGame = {
  sport: TrackSport;
  /** ESPN event id. */
  event: string;
  date: string;
  game: string;
  start: string;
  loggedAt: string;
  note?: string;
  /** What we learned, written after grading. */
  lesson?: string;
  legs: TrackLeg[];
};

/** One player's box score, by stat group ("rushing") and then label ("YDS"). NBA has the single group "box". */
export type PlayerBox = { played: boolean; stats: Record<string, Record<string, string>> };

/**
 * How far a stated chance may sit above the market. Over the 180 legs in slips/book.ts with both numbers (Oct 20 to
 * Dec 27, 2026) the price alone beat ours, and a claimed edge did not predict a hit.
 */
export const MAX_OVER_PRICE = 0.03;
/** Ceiling with no market price: legs we called 75% or better hit 26 of 41, against 83% stated. */
export const MAX_WITHOUT_PRICE = 0.7;

const num = (s: string | undefined) => {
  const n = Number.parseFloat(s ?? "0");
  return Number.isFinite(n) ? n : 0;
};
const nfl = (group: string, label: string) => (b: PlayerBox) => num(b.stats[group]?.[label]);
const nba = (...labels: string[]) => (b: PlayerBox) => labels.reduce((t, l) => t + num(b.stats.box?.[l]), 0);

export const MARKETS: Record<TrackSport, Record<string, (b: PlayerBox) => number>> = {
  nfl: {
    // A thrown touchdown never counts as an anytime touchdown.
    "anytime touchdown": (b) => Object.entries(b.stats).reduce((t, [g, s]) => (g === "passing" ? t : t + num(s.TD)), 0),
    "passing yards": nfl("passing", "YDS"),
    "passing touchdowns": nfl("passing", "TD"),
    "rushing yards": nfl("rushing", "YDS"),
    "rushing attempts": nfl("rushing", "CAR"),
    "receiving yards": nfl("receiving", "YDS"),
    receptions: nfl("receiving", "REC"),
  },
  nba: {
    points: nba("PTS"),
    rebounds: nba("REB"),
    assists: nba("AST"),
    threes: nba("3PT"),
    steals: nba("STL"),
    blocks: nba("BLK"),
    "points+rebounds+assists": nba("PTS", "REB", "AST"),
    "points+rebounds": nba("PTS", "REB"),
    "points+assists": nba("PTS", "AST"),
    "rebounds+assists": nba("REB", "AST"),
  },
};

export const nameKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(jr|sr|ii|iii|iv)\b\.?/g, "")
    .replace(/[^a-z]/g, "");

/** Problems that would make a leg ungradable or its score meaningless. */
export function legErrors(sport: TrackSport, l: TrackLeg): string[] {
  const at = `${l.player} ${l.market}`;
  const bad: string[] = [];
  if (!l.player) bad.push("leg without a player");
  if (!Object.hasOwn(MARKETS[sport], l.market)) bad.push(`${at}: unknown market, use ${Object.keys(MARKETS[sport]).join(", ")}`);
  if (l.side !== "over" && l.side !== "under") bad.push(`${at}: side must be over or under`);
  if (!(l.line >= 0) || l.line % 1 !== 0.5) bad.push(`${at}: line must be a half line (60+ is 59.5)`);
  if (!(l.p > 0 && l.p < 1)) bad.push(`${at}: p must be between 0 and 1`);
  if (l.price !== undefined && !(l.price > 0 && l.price < 1)) bad.push(`${at}: price is the side's cost in dollars, 0 to 1`);
  const cap = l.price === undefined ? MAX_WITHOUT_PRICE : l.price + MAX_OVER_PRICE;
  if (l.p > cap + 1e-9) bad.push(`${at}: p ${l.p} is over the ${cap.toFixed(2)} cap; put your own number in read and lower p`);
  if (l.read !== undefined && !(l.read > 0 && l.read < 1)) bad.push(`${at}: read must be between 0 and 1`);
  if (!l.why) bad.push(`${at}: say why`);
  return bad;
}

/**
 * Grade one leg from a final box score. A player who sat is void. A player missing from the box stays open:
 * ESPN lists nobody without a stat in the NFL, so "no catches" and "inactive" look the same and need a look.
 */
export function gradeLeg(sport: TrackSport, l: TrackLeg, box: PlayerBox | undefined): TrackLeg {
  if (l.result !== "open" || !box) return l;
  if (!box.played) return { ...l, result: "void" };
  const actual = MARKETS[sport][l.market](box);
  return { ...l, actual, result: actual > l.line === (l.side === "over") ? "hit" : "miss" };
}

export type Tally = { n: number; hits: number; expected: number; brier: number };
export type PricedTally = Tally & { marketExpected: number; marketBrier: number; /** Profit per $1 staked on each leg, before fees. */ roi: number };

const settled = (l: TrackLeg) => l.result === "hit" || l.result === "miss";
const y = (l: TrackLeg) => (l.result === "hit" ? 1 : 0);
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function tally(legs: TrackLeg[]): Tally {
  const g = legs.filter(settled);
  return { n: g.length, hits: sum(g.map(y)), expected: sum(g.map((l) => l.p)), brier: mean(g.map((l) => (l.p - y(l)) ** 2)) };
}

/** Our chances against the market's, over the graded legs that carry a price. */
export function pricedTally(legs: TrackLeg[]): PricedTally {
  const g = legs.filter((l) => settled(l) && l.price !== undefined);
  return {
    ...tally(g),
    marketExpected: sum(g.map((l) => l.price!)),
    marketBrier: mean(g.map((l) => (l.price! - y(l)) ** 2)),
    roi: mean(g.map((l) => y(l) / l.price! - 1)),
  };
}

/** A game's legs as one slip: it wins only if every leg that was not voided hits. */
export function slipResult(g: TrackGame): LegResult {
  if (g.legs.some((l) => l.result === "miss")) return "miss";
  if (g.legs.some((l) => l.result === "open")) return "open";
  return g.legs.some((l) => l.result === "hit") ? "hit" : "void";
}
