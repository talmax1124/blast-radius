/**
 * Practice-pick tracker. Data lives in src/lib/track/games, one file per sport and day.
 *
 *   node --experimental-strip-types src/lib/track/cli.ts slate nfl 2026-12-28   today's games and event ids
 *   node --experimental-strip-types src/lib/track/cli.ts add picks.json         log picks; refuses a game that has started
 *   node --experimental-strip-types src/lib/track/cli.ts grade                  grade every open leg whose game is final
 *   node --experimental-strip-types src/lib/track/cli.ts score                  the scorecard
 *
 * picks.json is a list of { sport, event, note, legs: [{ player, market, side, line, p, price, read, why }] }.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { gradeLeg, legErrors, nameKey, pricedTally, slipResult, tally, type PlayerBox, type TrackGame, type TrackLeg, type TrackSport } from "./track.ts";

const DIR = new URL("./games/", import.meta.url);
const PATHS: Record<TrackSport, string> = { nfl: "football/nfl", nba: "basketball/nba" };
const etDate = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
const etTime = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" });
const pct = (x: number) => `${(x * 100).toFixed(0)}%`;

async function espn(sport: TrackSport, path: string) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${PATHS[sport]}/${path}`, { signal: AbortSignal.timeout(20_000) });
      if (!r.ok) throw new Error(`ESPN ${r.status}: ${path}`);
      return await r.json();
    } catch (e) {
      if (i >= 2) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * (i + 1)));
    }
  }
}

const read = (f: string): TrackGame[] => JSON.parse(readFileSync(new URL(f, DIR), "utf8"));
const write = (f: string, games: TrackGame[]) => writeFileSync(new URL(f, DIR), `${JSON.stringify(games, null, 2)}\n`);
const files = () => readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();

function boxes(sport: TrackSport, summary: any): Map<string, PlayerBox> {
  const out = new Map<string, PlayerBox>();
  for (const team of summary.boxscore?.players ?? [])
    for (const group of team.statistics ?? [])
      for (const a of group.athletes ?? []) {
        const key = nameKey(a.athlete.displayName);
        const box = out.get(key) ?? { played: false, stats: {} };
        if (!a.didNotPlay && a.stats?.length) {
          box.played = true;
          box.stats[sport === "nba" ? "box" : group.name] = Object.fromEntries(group.labels.map((l: string, i: number) => [l, a.stats[i]]));
        }
        out.set(key, box);
      }
  return out;
}

async function slate(sport: TrackSport, date: string) {
  const d = await espn(sport, `scoreboard?dates=${date.replaceAll("-", "")}`);
  if (!d.events?.length) console.log(`no ${sport} games on ${date}`);
  for (const e of d.events ?? []) console.log(e.id, e.shortName.padEnd(12), etTime(e.date).padEnd(9), "ET", e.status.type.shortDetail);
}

async function add(path: string) {
  const picks: { sport: TrackSport; event: string; note?: string; legs: Omit<TrackLeg, "actual" | "result">[] }[] = JSON.parse(readFileSync(path, "utf8"));
  let failed = false;
  for (const p of picks) {
    const legs: TrackLeg[] = p.legs.map((l) => ({ ...l, actual: null, result: "open" }));
    const errors = PATHS[p.sport] ? legs.flatMap((l) => legErrors(p.sport, l)) : [`unknown sport ${p.sport}`];
    if (!legs.length) errors.push("no legs");
    if (errors.length) {
      failed = true;
      console.log(`REFUSED ${p.event}: ${errors.join("; ")}`);
      continue;
    }
    const c = (await espn(p.sport, `summary?event=${p.event}`)).header.competitions[0];
    const now = new Date();
    if (c.status.type.state !== "pre" || now >= new Date(c.date)) {
      failed = true;
      console.log(`REFUSED ${p.event}: the game has started, so this is not a prediction`);
      continue;
    }
    const side = (h: string) => c.competitors.find((t: any) => t.homeAway === h).team.abbreviation;
    const date = etDate(c.date);
    const file = `${date}-${p.sport}.json`;
    const games = existsSync(new URL(file, DIR)) ? read(file) : [];
    if (games.some((g) => g.event === p.event)) {
      console.log(`SKIPPED ${p.event}: already logged`);
      continue;
    }
    const g: TrackGame = { sport: p.sport, event: p.event, date, game: `${side("away")}@${side("home")}`, start: c.date, loggedAt: now.toISOString(), note: p.note, legs };
    write(file, [...games, g]);
    console.log(`logged ${g.game}: ${legs.length} legs, ${pct(legs.reduce((t, l) => t * l.p, 1))} to hit them all if independent`);
  }
  if (failed) process.exitCode = 1;
}

async function grade() {
  for (const f of files()) {
    const games = read(f);
    let changed = false;
    for (const g of games) {
      if (!g.legs.some((l) => l.result === "open")) continue;
      const s = await espn(g.sport, `summary?event=${g.event}`);
      const status = s.header.competitions[0].status.type;
      if (!status.completed) {
        console.log(`${g.date} ${g.game}: ${status.description}, still open`);
        continue;
      }
      const box = boxes(g.sport, s);
      // A final game whose box score is not posted yet must not be graded as if nobody played.
      if (!box.size) {
        console.log(`${g.date} ${g.game}: final, no box score yet`);
        continue;
      }
      g.legs = g.legs.map((l) => gradeLeg(g.sport, l, box.get(nameKey(l.player))));
      changed = true;
      console.log(`${g.date} ${g.game}: slip ${slipResult(g)}`);
      for (const l of g.legs) {
        const missing = l.result === "open" ? "  NOT IN BOX: check whether they played, then set actual and result by hand" : "";
        console.log(`  ${l.result.padEnd(4)} ${l.player} ${l.side} ${l.line} ${l.market}: ${l.actual ?? "-"} (said ${pct(l.p)})${missing}`);
      }
    }
    if (changed) write(f, games);
  }
}

function scorecard() {
  const games = files().flatMap(read);
  for (const sport of ["nfl", "nba"] as const) {
    const gs = games.filter((g) => g.sport === sport);
    const legs = gs.flatMap((g) => g.legs);
    const t = tally(legs);
    console.log(`\n${sport.toUpperCase()}: ${gs.length} games tracked, ${t.n} legs graded, ${legs.filter((l) => l.result === "open").length} open`);
    if (!t.n) continue;
    console.log(`  ${t.hits} hit (${pct(t.hits / t.n)}), ${t.expected.toFixed(1)} expected, Brier ${t.brier.toFixed(3)}`);
    const m = pricedTally(legs);
    if (m.n) console.log(`  against the price (${m.n} legs): ours ${m.brier.toFixed(3)}, market ${m.marketBrier.toFixed(3)} (lower is better); market expected ${m.marketExpected.toFixed(1)}; return ${pct(m.roi)} per leg before fees`);
    const reads = tally(legs.filter((l) => l.read !== undefined).map((l) => ({ ...l, p: l.read! })));
    const held = tally(legs.filter((l) => l.read !== undefined));
    if (reads.n) console.log(`  raw reads (${reads.n} legs): ${reads.brier.toFixed(3)} against ${held.brier.toFixed(3)} held near the price; if raw wins over 50+ legs, loosen the cap`);
    const slips = gs.map(slipResult);
    console.log(`  full slips: ${slips.filter((r) => r === "hit").length} won of ${slips.filter((r) => r === "hit" || r === "miss").length}`);
    const row = (name: string, ls: TrackLeg[]) => {
      const r = tally(ls);
      if (r.n) console.log(`  ${name.padEnd(34)} ${String(r.hits).padStart(3)}/${String(r.n).padEnd(3)} ${pct(r.hits / r.n).padStart(4)}  said ${pct(r.expected / r.n)}`);
    };
    for (const k of [...new Set(legs.map((l) => `${l.market} ${l.side}`))].sort()) row(k, legs.filter((l) => `${l.market} ${l.side}` === k));
    for (const [a, b] of [[0, 0.55], [0.55, 0.65], [0.65, 0.75], [0.75, 1]]) row(`said ${pct(a)}–${pct(b)}`, legs.filter((l) => l.p >= a && l.p < b));
    const lessons = gs.filter((g) => g.lesson).slice(-10);
    if (lessons.length) console.log("  recent lessons:");
    for (const g of lessons) console.log(`  - ${g.date} ${g.game}: ${g.lesson}`);
  }
}

const [cmd, a, b] = process.argv.slice(2);
if (cmd === "slate" && (a === "nfl" || a === "nba")) await slate(a, b ?? etDate(new Date().toISOString()));
else if (cmd === "add" && a) await add(a);
else if (cmd === "grade") await grade();
else if (cmd === "score") scorecard();
else {
  console.log("usage: slate nfl|nba [YYYY-MM-DD] | add picks.json | grade | score");
  process.exitCode = 1;
}
