import assert from "node:assert/strict";
import { test } from "node:test";
import { gradeLeg, legErrors, nameKey, pricedTally, slipResult, type PlayerBox, type TrackGame, type TrackLeg } from "./track.ts";

const leg = (o: Partial<TrackLeg> = {}): TrackLeg => ({ player: "A", market: "rushing yards", side: "over", line: 59.5, p: 0.5, price: 0.5, why: "x", actual: null, result: "open", ...o });
const box = (stats: PlayerBox["stats"], played = true): PlayerBox => ({ played, stats });

test("grades overs and unders on the half line", () => {
  assert.equal(gradeLeg("nfl", leg(), box({ rushing: { YDS: "60" } })).result, "hit");
  assert.equal(gradeLeg("nfl", leg(), box({ rushing: { YDS: "59" } })).result, "miss");
  assert.equal(gradeLeg("nfl", leg({ side: "under" }), box({ rushing: { YDS: "59" } })).result, "hit");
});

test("a thrown touchdown is not an anytime touchdown", () => {
  const td = leg({ market: "anytime touchdown", line: 0.5 });
  assert.equal(gradeLeg("nfl", td, box({ passing: { TD: "3" }, rushing: { TD: "0" } })).result, "miss");
  assert.equal(gradeLeg("nfl", td, box({ passing: { TD: "0" }, receiving: { TD: "1" } })).actual, 1);
});

test("NBA combos add up and threes read makes", () => {
  const b = box({ box: { PTS: "20", REB: "8", AST: "4", "3PT": "3-9" } });
  assert.equal(gradeLeg("nba", leg({ market: "points+rebounds+assists", line: 31.5 }), b).actual, 32);
  assert.equal(gradeLeg("nba", leg({ market: "threes", line: 2.5 }), b).actual, 3);
});

test("a player who sat is void and one missing from the box stays open", () => {
  assert.equal(gradeLeg("nba", leg({ market: "points", line: 9.5 }), box({}, false)).result, "void");
  assert.equal(gradeLeg("nfl", leg(), undefined).result, "open");
});

test("bad legs are refused", () => {
  assert.deepEqual(legErrors("nfl", leg()), []);
  assert.equal(legErrors("nfl", leg({ market: "points" })).length, 1);
  assert.equal(legErrors("nfl", leg({ line: 60 })).length, 1);
  assert.equal(legErrors("nfl", leg({ price: 63 })).length, 1);
});

test("a chance far above the price is refused, but the raw read is kept", () => {
  assert.deepEqual(legErrors("nfl", leg({ p: 0.53, price: 0.5, read: 0.62 })), []);
  assert.equal(legErrors("nfl", leg({ p: 0.62, price: 0.5 })).length, 1);
  assert.equal(legErrors("nfl", leg({ p: 0.72, price: undefined })).length, 1);
});

test("return is measured against the price", () => {
  const t = pricedTally([leg({ result: "hit" }), leg({ result: "miss" }), leg({ result: "void" })]);
  assert.equal(t.n, 2);
  assert.equal(t.roi, 0);
});

test("a slip needs every live leg", () => {
  const g = (...r: TrackLeg["result"][]) => ({ legs: r.map((result) => leg({ result })) }) as TrackGame;
  assert.equal(slipResult(g("hit", "void")), "hit");
  assert.equal(slipResult(g("open", "miss")), "miss");
  assert.equal(slipResult(g("hit", "open")), "open");
});

test("names match across suffixes and accents", () => {
  assert.equal(nameKey("Luka Dončić"), nameKey("Luka Doncic"));
  assert.equal(nameKey("Brian Thomas Jr."), nameKey("Brian Thomas"));
});
