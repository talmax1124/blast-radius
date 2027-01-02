/** Graded cards. A leg stays open until the box is final. A ticket with a miss is a miss. */

import type { LedgerLeg, Sport } from "../board/types.ts";

export type BookLeg = {
  name: string;
  market: string;
  side: "over" | "under";
  line: number;
  actual: number | null;
  result: "hit" | "miss" | "open" | "void";
  /** Raw model chance before the trust factor, with the board's market key. Legs without one do not train calibration. */
  model?: { sport: Sport; key: string; p: number };
  /** Hard Rock price taken, American odds, and the other side when it was posted. Scores the model against the book. */
  price?: number;
  opposite?: number;
  /**
   * The chance stated for a pick that did not come from the sim (game logs, book juice, injuries, weather).
   * Scored on its own scorecard and never used to fit the sim's trust factors.
   */
  lean?: { sport: Sport; p: number };
};

export type BookCard = {
  date: string;
  title: string;
  result: "hit" | "miss" | "open";
  legs: BookLeg[];
};

export const BOOK: BookCard[] = [
  {
    // Hard Rock quoted +638 and the user boosted it to about Kalshi's 9.13x (+813). Only Tuten's leg price is Hard Rock's;
    // the others are DraftKings (Croskey-Merritt) and Kalshi. Placed before inactives.
    date: "2027-01-02",
    title: "Placed: Hard Rock WSH@JAX 4-man (boosted to about +813)",
    result: "open",
    legs: [
      { name: "Bhayshul Tuten", market: "anytime touchdown", side: "over", line: 0.5, actual: null, result: "open", price: -145, lean: { sport: "nfl", p: 0.54 } },
      { name: "Jacory Croskey-Merritt", market: "anytime touchdown", side: "over", line: 0.5, actual: null, result: "open", price: 130, lean: { sport: "nfl", p: 0.43 } },
      { name: "J.K. Dobbins", market: "rushing yards", side: "over", line: 29.5, actual: null, result: "open", price: -178, lean: { sport: "nfl", p: 0.65 } },
      { name: "Jakobi Meyers", market: "receiving yards", side: "over", line: 29.5, actual: null, result: "open", price: -245, lean: { sport: "nfl", p: 0.72 } },
    ],
  },
  {
    // 4/5, missed only on Nabers: 3 catches on 8 targets as DET won 17-10. Gibbs 2 TDs, Likely 40-yd TD, LaPorta 3, Goff 275.
    // Without LaPorta, Kalshi quoted 6.28x with injury protection; he was added before inactives. St. Brown (ribs) was a game-time decision.
    date: "2026-12-28",
    title: "Placed: Kalshi MNF NYG@DET 5-man",
    result: "miss",
    legs: [
      { name: "Jahmyr Gibbs", market: "anytime touchdown", side: "over", line: 0.5, actual: 2, result: "hit", price: -317, lean: { sport: "nfl", p: 0.77 } },
      { name: "Isaiah Likely", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", price: 163, lean: { sport: "nfl", p: 0.4 } },
      { name: "Malik Nabers", market: "receptions", side: "over", line: 4.5, actual: 3, result: "miss", price: -270, lean: { sport: "nfl", p: 0.74 } },
      { name: "Jared Goff", market: "passing yards", side: "over", line: 249.5, actual: 275, result: "hit", price: -133, lean: { sport: "nfl", p: 0.58 } },
      { name: "Sam LaPorta", market: "receptions", side: "over", line: 2.5, actual: 3, result: "hit", price: -285, lean: { sport: "nfl", p: 0.76 } },
    ],
  },
  {
    // Built at halftime (JAX 20-17) as full-game "reach" numbers; the user did not say it was placed. 3/5, and the 4-man
    // without Lawrence went 2/4. Lamb stopped at 72 (65 at half); Meyers had 41 at half and no second-half target.
    date: "2026-12-27",
    title: "Kalshi halftime 5-man: JAX@DAL (full-game reach)",
    result: "miss",
    legs: [
      { name: "J.K. Dobbins", market: "rushing yards", side: "over", line: 39.5, actual: 79, result: "hit", price: -178, lean: { sport: "nfl", p: 0.7 } },
      { name: "CeeDee Lamb", market: "receiving yards", side: "over", line: 89.5, actual: 72, result: "miss", price: -317, lean: { sport: "nfl", p: 0.75 } },
      { name: "Jakobi Meyers", market: "receiving yards", side: "over", line: 59.5, actual: 41, result: "miss", price: -108, lean: { sport: "nfl", p: 0.57 } },
      { name: "Dak Prescott", market: "passing touchdowns", side: "over", line: 2.5, actual: 3, result: "hit", price: -213, lean: { sport: "nfl", p: 0.69 } },
      { name: "Trevor Lawrence", market: "passing touchdowns", side: "over", line: 1.5, actual: 2, result: "hit", price: -194, lean: { sport: "nfl", p: 0.65 } },
    ],
  },
  {
    // 4/6. McCaffrey was held out of the end zone (KC 20-9; SF had no TD) and Tuten finished 5 yards short at 55 on 15
    // carries while Dobbins ran 13 times for 79. Jeanty 56, Bowers 99, Kittle 27 (under 70) and Tuten's 18-yd TD hit.
    date: "2026-12-27",
    title: "Placed: Kalshi late 6-man (TEN@LV, SF@KC, JAX@DAL)",
    result: "miss",
    legs: [
      { name: "Ashton Jeanty", market: "receiving yards", side: "over", line: 29.5, actual: 56, result: "hit", price: -144, lean: { sport: "nfl", p: 0.72 } },
      { name: "Brock Bowers", market: "receiving yards", side: "over", line: 59.5, actual: 99, result: "hit", price: -245, lean: { sport: "nfl", p: 0.74 } },
      { name: "Christian McCaffrey", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", price: -163, lean: { sport: "nfl", p: 0.72 } },
      { name: "George Kittle", market: "receiving yards", side: "under", line: 69.5, actual: 27, result: "hit", price: -104, lean: { sport: "nfl", p: 0.75 } },
      { name: "Bhayshul Tuten", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", price: -178, lean: { sport: "nfl", p: 0.7 } },
      { name: "Bhayshul Tuten", market: "rushing yards", side: "over", line: 59.5, actual: 55, result: "miss", price: -150, lean: { sport: "nfl", p: 0.65 } },
    ],
  },
  {
    // 4/6. McMillan 117, Hubbard 124, Olave 79 (64-yd TD) and Braelon Allen 105 hit. McBride 2 catches for 22 on 9 targets
    // in a 41-16 NO rout; Hunter Henry 2 for 17 as NE was shut out 34-0 with DeVito.
    date: "2026-12-27",
    title: "Placed: Kalshi 1 PM 6-man (CAR@PIT, ARI@NO, NE@NYJ)",
    result: "miss",
    legs: [
      { name: "Tetairoa McMillan", market: "receiving yards", side: "over", line: 59.5, actual: 117, result: "hit", price: -133, lean: { sport: "nfl", p: 0.65 } },
      { name: "Chuba Hubbard", market: "rushing yards", side: "over", line: 59.5, actual: 124, result: "hit", price: -257, lean: { sport: "nfl", p: 0.7 } },
      { name: "Trey McBride", market: "receiving yards", side: "over", line: 49.5, actual: 22, result: "miss", price: -170, lean: { sport: "nfl", p: 0.8 } },
      { name: "Chris Olave", market: "receiving yards", side: "over", line: 59.5, actual: 79, result: "hit", price: -170, lean: { sport: "nfl", p: 0.58 } },
      { name: "Hunter Henry", market: "receiving yards", side: "over", line: 29.5, actual: 17, result: "miss", price: -122, lean: { sport: "nfl", p: 0.78 } },
      { name: "Braelon Allen", market: "rushing yards", side: "over", line: 49.5, actual: 105, result: "hit", price: -156, lean: { sport: "nfl", p: 0.72 } },
    ],
  },
  {
    // 3/5, missed by two (no promo refund). Both BUF@DEN backs were held out of the end zone in a 24-20 game where all four
    // TDs were passes; Cook 56 rush on 16 carries, Coleman 30 on 10. JSN 29-yd TD, Stafford 191 with 2 INT, Swift 63 and 2 TDs.
    // The 4-TD version (Swift TD instead of Swift 40+) would also have gone 3/5.
    date: "2026-12-25",
    title: "Placed: Kalshi Christmas 3-TD 5-man",
    result: "miss",
    legs: [
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", price: -156, lean: { sport: "nfl", p: 0.72 } },
      { name: "Jonah Coleman", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", price: -108, lean: { sport: "nfl", p: 0.6 } },
      { name: "Jaxon Smith-Njigba", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", price: 100, lean: { sport: "nfl", p: 0.6 } },
      { name: "Matthew Stafford", market: "passing yards", side: "under", line: 249.5, actual: 191, result: "hit", price: -376, lean: { sport: "nfl", p: 0.88 } },
      { name: "D'Andre Swift", market: "rushing yards", side: "over", line: 39.5, actual: 63, result: "hit", price: -170, lean: { sport: "nfl", p: 0.7 } },
    ],
  },
  {
    // 1/5. Only JSN scored (15-yd TD). Cook ran 115 yards on 20 carries but BUF's 4 TDs all came through the air;
    // Allen threw 296/4 and the game went 34-28 (62). Milton hit a 73-yd TD to DeVonta Smith and finished with 235.
    date: "2026-12-19",
    title: "Placed: Kalshi SEA@PHI + CHI@BUF 5-leg combo",
    result: "miss",
    legs: [
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", price: -178, lean: { sport: "nfl", p: 0.7 } },
      { name: "Josh Allen", market: "passing yards", side: "under", line: 249.5, actual: 296, result: "miss", price: -100, lean: { sport: "nfl", p: 0.6 } },
      { name: "CHI @ BUF", market: "total points", side: "under", line: 55.5, actual: 62, result: "miss", price: -100, lean: { sport: "nfl", p: 0.57 } },
      { name: "Joe Milton III", market: "passing yards", side: "under", line: 174.5, actual: 235, result: "miss", price: -138, lean: { sport: "nfl", p: 0.62 } },
      { name: "Jaxon Smith-Njigba", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", price: -117, lean: { sport: "nfl", p: 0.6 } },
    ],
  },
  {
    // Halftime Kalshi slip (SF 21-7 at the half), built after Deebo went to the locker room and kept apart from the pregame combo.
    // Herbert (291) and CMC (113) cleared; Njoku finished 2 yards short (48) and Kittle 2 short (38) as SF ran the clock.
    date: "2026-12-17",
    title: "Kalshi halftime: SF@LAC (full-game reach)",
    result: "miss",
    legs: [
      { name: "Justin Herbert", market: "passing yards", side: "over", line: 224.5, actual: 291, result: "hit", price: -150, lean: { sport: "nfl", p: 0.62 } },
      { name: "David Njoku", market: "receiving yards", side: "over", line: 49.5, actual: 48, result: "miss", price: 108, lean: { sport: "nfl", p: 0.58 } },
      { name: "George Kittle", market: "receiving yards", side: "over", line: 39.5, actual: 38, result: "miss", price: -144, lean: { sport: "nfl", p: 0.62 } },
      { name: "Christian McCaffrey", market: "receiving yards", side: "over", line: 109.5, actual: 113, result: "hit", price: 100, lean: { sport: "nfl", p: 0.62 } },
    ],
  },
  {
    // Placed: Kalshi 5-market combo, $10 to pay $90.41. SF 31-21. CMC scored (50-yd catch), Purdy threw 3 TDs, the total stayed at 52.
    // Herbert threw 0 INTs on 45 attempts, and CMC ran for only 39 on 15 carries (113 receiving instead).
    date: "2026-12-17",
    title: "Placed: Kalshi TNF SF@LAC 5-market combo",
    result: "miss",
    legs: [
      { name: "Justin Herbert", market: "interceptions", side: "over", line: 0.5, actual: 0, result: "miss", price: -194, lean: { sport: "nfl", p: 0.62 } },
      { name: "Brock Purdy", market: "passing touchdowns", side: "over", line: 1.5, actual: 3, result: "hit", price: -285, lean: { sport: "nfl", p: 0.75 } },
      { name: "Christian McCaffrey", market: "rushing yards", side: "over", line: 59.5, actual: 39, result: "miss", price: -117, lean: { sport: "nfl", p: 0.58 } },
      { name: "Christian McCaffrey", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", price: -257, lean: { sport: "nfl", p: 0.7 } },
      { name: "SF @ LAC", market: "total points", side: "under", line: 55.5, actual: 52, result: "hit", price: -186, lean: { sport: "nfl", p: 0.74 } },
    ],
  },
  {
    // Six games, two legs each. 5/12: Booker, Harden (37 PRA), D. Mitchell (10 ast), Kessler (7) and Oubre (33) hit. da Silva went 1-9,
    // Barnes scored 15 on 0 threes tried, Castle 0-3, Bam had 5 boards in 38 min, Collins had 2 assists, Dosunmu and Siakam 1 three each.
    date: "2026-12-16",
    title: "NBA 6-game 12-leg parlay (2 legs per game)",
    result: "miss",
    legs: [
      { name: "Devin Booker", market: "threes", side: "over", line: 1.5, actual: 2, result: "hit", price: -189, lean: { sport: "nba", p: 0.62 } },
      { name: "John Collins", market: "assists", side: "under", line: 1.5, actual: 2, result: "miss", price: -197, lean: { sport: "nba", p: 0.63 } },
      { name: "James Harden", market: "pts+reb+ast", side: "over", line: 28.5, actual: 37, result: "hit", price: -125, lean: { sport: "nba", p: 0.57 } },
      { name: "Tristan da Silva", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss", price: -167, lean: { sport: "nba", p: 0.62 } },
      { name: "Scottie Barnes", market: "points", side: "over", line: 25.5, actual: 15, result: "miss", price: -120, lean: { sport: "nba", p: 0.57 } },
      { name: "Stephon Castle", market: "threes", side: "over", line: 1.5, actual: 0, result: "miss", price: -142, lean: { sport: "nba", p: 0.6 } },
      { name: "Bam Adebayo", market: "rebounds", side: "over", line: 8.5, actual: 5, result: "miss", price: -135, lean: { sport: "nba", p: 0.56 } },
      { name: "Davion Mitchell", market: "assists", side: "over", line: 7.5, actual: 10, result: "hit", price: -140, lean: { sport: "nba", p: 0.57 } },
      { name: "Walker Kessler", market: "points", side: "under", line: 12.5, actual: 7, result: "hit", price: -127, lean: { sport: "nba", p: 0.6 } },
      { name: "Ayo Dosunmu", market: "threes", side: "over", line: 1.5, actual: 1, result: "miss", price: -170, lean: { sport: "nba", p: 0.6 } },
      { name: "Pascal Siakam", market: "threes", side: "over", line: 1.5, actual: 1, result: "miss", price: -134, lean: { sport: "nba", p: 0.6 } },
      { name: "Kelly Oubre Jr.", market: "points", side: "over", line: 11.5, actual: 33, result: "hit", price: -118, lean: { sport: "nba", p: 0.56 } },
    ],
  },
  {
    // 0/5. Hachimura played 19 min in a 109-86 CHA blowout (a 3.5-point spread). da Silva 1-9 from three, Castle 0-3,
    // Martin 2 assists in 36 min with Washington out, Bam 5 rebounds. The Flagg 27+ swap I offered would have hit (35).
    date: "2026-12-16",
    title: "NBA 5-leg role-change parlay",
    result: "miss",
    legs: [
      { name: "Rui Hachimura", market: "points", side: "over", line: 12.5, actual: 6, result: "miss", price: -127, lean: { sport: "nba", p: 0.6 } },
      { name: "Tristan da Silva", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss", price: -167, lean: { sport: "nba", p: 0.62 } },
      { name: "Stephon Castle", market: "threes", side: "over", line: 1.5, actual: 0, result: "miss", price: -142, lean: { sport: "nba", p: 0.6 } },
      { name: "Caleb Martin", market: "assists", side: "over", line: 2.5, actual: 2, result: "miss", price: -143, lean: { sport: "nba", p: 0.62 } },
      { name: "Bam Adebayo", market: "rebounds", side: "over", line: 8.5, actual: 5, result: "miss", price: -135, lean: { sport: "nba", p: 0.56 } },
    ],
  },
  {
    // Placed (DraftKings SGP). JAX 27-9, 36 total points. All four legs hit. Built only from verified legs after a recheck dropped
    // Rudolph's under (he threw for 231), Pittman (7) and Darnell Washington (6).
    date: "2026-12-14",
    title: "Placed: MNF PIT@JAX 4-man (won)",
    result: "hit",
    legs: [
      { name: "Pat Freiermuth", market: "receiving yards", side: "over", line: 20.5, actual: 52, result: "hit", lean: { sport: "nfl", p: 0.57 } },
      { name: "Jakobi Meyers", market: "receiving yards", side: "over", line: 54.5, actual: 88, result: "hit", lean: { sport: "nfl", p: 0.58 } },
      { name: "Jaylen Warren", market: "rushing yards", side: "under", line: 55.5, actual: 42, result: "hit", lean: { sport: "nfl", p: 0.55 } },
      { name: "PIT @ JAX", market: "total points", side: "under", line: 37.5, actual: 36, result: "hit", lean: { sport: "nfl", p: 0.54 } },
    ],
  },
  {
    // Five games, proven bet types. Cook (2 TDs), London (126) and Jeanty (29) hit; McCaffrey was held out of the end zone
    // (Kittle scored SF's TD) and Burrow threw for 217 while running one in. Swap-ins: Pitts 4 receptions hit, Kittle 20 yards missed.
    date: "2026-12-13",
    title: "NFL Sunday 5-game slip (TDs, WR/RB receiving, Burrow)",
    result: "miss",
    legs: [
      { name: "Christian McCaffrey", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.68 } },
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 2, result: "hit", lean: { sport: "nfl", p: 0.68 } },
      { name: "Drake London", market: "receiving yards", side: "over", line: 56.5, actual: 126, result: "hit", lean: { sport: "nfl", p: 0.62 } },
      { name: "Ashton Jeanty", market: "receiving yards", side: "over", line: 26.5, actual: 29, result: "hit", lean: { sport: "nfl", p: 0.62 } },
      { name: "Joe Burrow", market: "passing yards", side: "over", line: 268.5, actual: 217, result: "miss", lean: { sport: "nfl", p: 0.57 } },
    ],
  },
  {
    // Neutral site (Hinkle). Wembanyama and Harper both played; Harper's 7 assists came out of Castle's share (5). Every other leg hit.
    date: "2026-12-11",
    title: "NBA SGP: SA vs BOS",
    result: "miss",
    legs: [
      { name: "Stephon Castle", market: "assists", side: "over", line: 6.5, actual: 5, result: "miss", price: -124, lean: { sport: "nba", p: 0.56 } },
      { name: "Devin Vassell", market: "points", side: "over", line: 11.5, actual: 13, result: "hit", price: -114, lean: { sport: "nba", p: 0.55 } },
      { name: "Neemias Queta", market: "assists", side: "over", line: 1.5, actual: 3, result: "hit", price: -139, lean: { sport: "nba", p: 0.57 } },
      { name: "Derrick White", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit", price: -185, lean: { sport: "nba", p: 0.62 } },
      { name: "De'Aaron Fox", market: "threes", side: "under", line: 1.5, actual: 1, result: "hit", price: -203, lean: { sport: "nba", p: 0.63 } },
    ],
  },
  {
    // DAL -1.5 won by 34. The "close game" premise failed: Portland's starters sat late (Clingan 27 min, 10 reb). Flagg and Scoot hit.
    date: "2026-12-10",
    title: "NBA SGP: POR@DAL (rebounds with Lively out)",
    result: "miss",
    legs: [
      { name: "Donovan Clingan", market: "rebounds", side: "over", line: 11.5, actual: 10, result: "miss", price: -131, lean: { sport: "nba", p: 0.6 } },
      { name: "Toumani Camara", market: "rebounds", side: "over", line: 4.5, actual: 4, result: "miss", price: -158, lean: { sport: "nba", p: 0.61 } },
      { name: "Daniel Gafford", market: "assists", side: "over", line: 1.5, actual: 1, result: "miss", price: -155, lean: { sport: "nba", p: 0.6 } },
      { name: "Cooper Flagg", market: "assists", side: "over", line: 5.5, actual: 10, result: "hit", price: -150, lean: { sport: "nba", p: 0.56 } },
      { name: "Scoot Henderson", market: "rebounds", side: "over", line: 2.5, actual: 3, result: "hit", price: -171, lean: { sport: "nba", p: 0.62 } },
    ],
  },
  {
    // MIN 10-9 in a defensive game (19 total vs 39.5). Henry and the Jefferson under hit; Hollins 14; Mason 38 but scored the only TD (not Jones).
    date: "2026-12-10",
    title: "TNF MIN@NE 4-man SGP",
    result: "miss",
    legs: [
      { name: "Hunter Henry", market: "receiving yards", side: "over", line: 21.5, actual: 43, result: "hit", lean: { sport: "nfl", p: 0.65 } },
      { name: "Mack Hollins", market: "receiving yards", side: "over", line: 30.5, actual: 14, result: "miss", lean: { sport: "nfl", p: 0.6 } },
      { name: "Justin Jefferson", market: "receiving yards", side: "under", line: 87.5, actual: 83, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Jordan Mason", market: "rushing yards", side: "over", line: 49.5, actual: 38, result: "miss", lean: { sport: "nfl", p: 0.55 } },
      { name: "Aaron Jones Sr.", market: "anytime touchdown (add-on)", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.47 } },
    ],
  },
  {
    // SEA 36-10. The run-heavy script came true (Charbonnet 23-111, 2 TD; Javonte 14-32), which is exactly why JSN (2 for 32) missed:
    // a receiving over does not belong on a slip built on the favorite running it out. Emanuel Wilson (dropped on verification) ran for 87.
    date: "2026-12-07",
    title: "MNF DAL@SEA 4-man SGP",
    result: "miss",
    legs: [
      { name: "Jaxon Smith-Njigba", market: "receiving yards", side: "over", line: 114.5, actual: 32, result: "miss", lean: { sport: "nfl", p: 0.58 } },
      { name: "Javonte Williams", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.57 } },
      { name: "Javonte Williams", market: "rushing yards", side: "under", line: 57.5, actual: 32, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Zach Charbonnet", market: "rushing yards", side: "over", line: 76.5, actual: 111, result: "hit", lean: { sport: "nfl", p: 0.55 } },
    ],
  },
  {
    // Curry returned and scored 47; Draymond fed him (9 assists), the opposite of the read that a returning star cuts a passer's assists.
    // The role-change overs/unders elsewhere went 5 for 5: Oubre 16, Barnes 7 ast, Tre Jones 6 ast, Grayson Allen 3 ast, Melton 6 pts.
    date: "2026-12-07",
    title: "NBA Monday legs (GS@NO + role-change picks)",
    result: "miss",
    legs: [
      { name: "Draymond Green", market: "assists", side: "under", line: 5.5, actual: 9, result: "miss", lean: { sport: "nba", p: 0.58 } },
      { name: "Zion Williamson", market: "pts+reb+ast", side: "over", line: 29.5, actual: 41, result: "hit", lean: { sport: "nba", p: 0.56 } },
      { name: "Derik Queen", market: "rebounds", side: "over", line: 5.5, actual: 4, result: "miss", lean: { sport: "nba", p: 0.57 } },
      { name: "Kelly Oubre Jr.", market: "points", side: "over", line: 11.5, actual: 16, result: "hit", lean: { sport: "nba", p: 0.56 } },
      { name: "Scottie Barnes", market: "assists", side: "over", line: 4.5, actual: 7, result: "hit", lean: { sport: "nba", p: 0.59 } },
      { name: "Tre Jones", market: "assists", side: "over", line: 4.5, actual: 6, result: "hit", lean: { sport: "nba", p: 0.58 } },
      { name: "De'Anthony Melton", market: "points", side: "under", line: 9.5, actual: 6, result: "hit", lean: { sport: "nba", p: 0.55 } },
    ],
  },
  {
    // Game-line 6-man from yards-per-play, QB news and weather. The underdog sides all lost big (DEN 41-10, CHI 27-9, MIN by 13);
    // the weather under and GB hit. Swapped-out legs: CIN/CLE Under 40.5 (37) and DET -6.5 (won by 8) would have hit.
    date: "2026-12-06",
    title: "NFL Sunday 6-man: spreads + weather under",
    result: "miss",
    legs: [
      { name: "Jaguars @ Bears", market: "spread (JAX +3)", side: "over", line: -3, actual: -18, result: "miss", lean: { sport: "nfl", p: 0.55 } },
      { name: "Packers @ Saints", market: "spread (GB -5.5)", side: "over", line: 5.5, actual: 13, result: "hit", lean: { sport: "nfl", p: 0.55 } },
      { name: "Commanders @ Titans", market: "spread (WSH -3.5)", side: "over", line: 3.5, actual: -7, result: "miss", lean: { sport: "nfl", p: 0.53 } },
      { name: "JAX @ CHI", market: "total points", side: "under", line: 43.5, actual: 36, result: "hit", lean: { sport: "nfl", p: 0.56 } },
      { name: "Dolphins @ Broncos", market: "spread (MIA +16.5)", side: "over", line: -16.5, actual: -31, result: "miss", lean: { sport: "nfl", p: 0.55 } },
      { name: "Panthers @ Vikings", market: "spread (CAR +7)", side: "over", line: -7, actual: -13, result: "miss", lean: { sport: "nfl", p: 0.53 } },
    ],
  },
  {
    // Feature-back TDs. The 4-leg anytime version (offered at +643, passed on) hit; the Gibbs 2+ upgrade missed (1 TD) and Swift missed.
    date: "2026-12-06",
    title: "NFL Sunday TD slip (Gibbs, McCaffrey, Cook, Irving + Swift)",
    result: "hit",
    legs: [
      { name: "Jahmyr Gibbs", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.68 } },
      { name: "Christian McCaffrey", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.67 } },
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.66 } },
      { name: "Bucky Irving", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.57 } },
    ],
  },
  {
    date: "2026-12-06",
    title: "NFL Sunday TD slip add-ons (Gibbs 2+, Swift)",
    result: "miss",
    legs: [
      { name: "Jahmyr Gibbs", market: "2+ touchdowns", side: "over", line: 1.5, actual: 1, result: "miss", lean: { sport: "nfl", p: 0.45 } },
      { name: "D'Andre Swift", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.5 } },
    ],
  },
  {
    // Goff cleared by half a yard. McBride: 3 catches for 64 and a TD in a 39-38 shootout. Gordon: 7 carries in a 41-10 loss.
    date: "2026-12-06",
    title: "NFL Sunday 5-game player props",
    result: "miss",
    legs: [
      { name: "George Kittle", market: "receiving yards", side: "over", line: 52.5, actual: 58, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Jared Goff", market: "passing yards", side: "over", line: 257.5, actual: 258, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Trey McBride", market: "receptions", side: "over", line: 6.5, actual: 3, result: "miss", lean: { sport: "nfl", p: 0.62 } },
      { name: "Hunter Henry", market: "receiving yards", side: "over", line: 29.5, actual: 33, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Ollie Gordon II", market: "rushing yards", side: "over", line: 50.5, actual: 32, result: "miss", lean: { sport: "nfl", p: 0.58 } },
    ],
  },
  {
    // Placed on Hard Rock (4-leg SGP at +670). KC 17-10 in a 27-point game: Corum ran for 107 but did not score; Mumpfield 33,
    // Kelce 3 for 14 (the short passes went to Walker and Emmett Johnson instead, 6 catches between them).
    date: "2026-12-03",
    title: "Placed: Hard Rock TNF KC@LAR 4-leg SGP (+670)",
    result: "miss",
    legs: [
      { name: "Konata Mumpfield", market: "receiving yards", side: "over", line: 44.5, actual: 33, result: "miss", lean: { sport: "nfl", p: 0.6 } },
      { name: "Blake Corum", market: "rushing yards", side: "over", line: 70.5, actual: 107, result: "hit", lean: { sport: "nfl", p: 0.57 } },
      { name: "Travis Kelce", market: "receiving yards", side: "over", line: 48.5, actual: 14, result: "miss", lean: { sport: "nfl", p: 0.57 } },
      { name: "Blake Corum", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.55 } },
    ],
  },
  {
    // Same game, Chalkboard version after inactives (Kelce receptions line dropped to 3.5; he caught 3).
    date: "2026-12-03",
    title: "TNF KC@LAR Chalkboard props",
    result: "miss",
    legs: [
      { name: "Travis Kelce", market: "receptions", side: "over", line: 3.5, actual: 3, result: "miss", lean: { sport: "nfl", p: 0.61 } },
      { name: "Konata Mumpfield", market: "receiving yards", side: "over", line: 45.5, actual: 33, result: "miss" },
      { name: "Blake Corum", market: "rushing yards", side: "over", line: 70.5, actual: 107, result: "hit" },
      { name: "Rashee Rice", market: "receiving yards", side: "over", line: 42.5, actual: 52, result: "hit", lean: { sport: "nfl", p: 0.55 } },
      { name: "Blake Corum", market: "rush + rec touchdowns", side: "over", line: 0.5, actual: 0, result: "miss" },
    ],
  },
  {
    // Both rebound reads (Clingan, Davis: backup bigs out) and the Wiggins LESS hit. The CLE@CHI legs collapsed on minutes:
    // Thomas played 16 (Harden, day-to-day, returned) and Okoro 18.
    date: "2026-12-03",
    title: "NBA Chalkboard 5-pick (role-change overs)",
    result: "miss",
    legs: [
      { name: "Isaac Okoro", market: "pts+reb+ast", side: "over", line: 13.5, actual: 8, result: "miss", lean: { sport: "nba", p: 0.58 } },
      { name: "Meleek Thomas", market: "assists", side: "over", line: 1.5, actual: 0, result: "miss", lean: { sport: "nba", p: 0.61 } },
      { name: "Donovan Clingan", market: "rebounds", side: "over", line: 11.5, actual: 14, result: "hit", lean: { sport: "nba", p: 0.57 } },
      { name: "Anthony Davis", market: "rebounds", side: "over", line: 9.5, actual: 14, result: "hit", lean: { sport: "nba", p: 0.57 } },
      { name: "Andrew Wiggins", market: "threes", side: "under", line: 1.5, actual: 1, result: "hit", lean: { sport: "nba", p: 0.65 } },
    ],
  },
  {
    // Role-change picks (injuries on the player's own team). Towns was a late scratch (not on the 6 PM injury list): void.
    // Daniels missed by one rebound. Backups: Gordon LESS 1.5 threes (1) and P.J. Washington MORE 4.5 reb (8) hit; Mikel Brown LESS 2.5 reb (6) missed.
    date: "2026-12-02",
    title: "NBA 4-pick (role-change overs, market-based chances)",
    result: "miss",
    legs: [
      { name: "Cedric Coward", market: "assists", side: "over", line: 2.5, actual: 3, result: "hit", price: -173, lean: { sport: "nba", p: 0.61 } },
      { name: "Dyson Daniels", market: "rebounds", side: "over", line: 7.5, actual: 7, result: "miss", price: -139, lean: { sport: "nba", p: 0.59 } },
      { name: "Karl-Anthony Towns", market: "assists", side: "over", line: 3.5, actual: null, result: "void", price: -166 },
      { name: "De'Andre Hunter", market: "assists", side: "over", line: 1.5, actual: 2, result: "hit", price: -164, lean: { sport: "nba", p: 0.6 } },
    ],
  },
  {
    // Placed on Chalkboard ($5, 16.65x). 0 for 5: every log was inflated by early-season games against weak non-conference
    // opponents, and all five players faced power-conference teams (ACC/SEC Challenge, Duke-Florida). Dent missed by one assist.
    date: "2026-12-01",
    title: "Placed: Chalkboard CBB 5-pick (last-8 game logs)",
    result: "miss",
    legs: [
      { name: "Sebastian Rancik", market: "points", side: "over", line: 17.5, actual: 14, result: "miss", lean: { sport: "nba", p: 0.72 } },
      { name: "Donovan Dent", market: "assists", side: "over", line: 8.5, actual: 8, result: "miss", lean: { sport: "nba", p: 0.7 } },
      { name: "Devin Royal", market: "rebounds", side: "over", line: 6.5, actual: 5, result: "miss", lean: { sport: "nba", p: 0.65 } },
      { name: "Paul McNeil Jr.", market: "assists + rebounds", side: "over", line: 5.5, actual: 4, result: "miss", lean: { sport: "nba", p: 0.72 } },
      { name: "Patrick Ngongba II", market: "rebounds", side: "over", line: 6.5, actual: 5, result: "miss", lean: { sport: "nba", p: 0.68 } },
    ],
  },
  {
    // First live CBB v2 opener-gap picks. Hofstra lost by 10 (covered +22.5); Pitt won outright at Missouri.
    date: "2026-12-01",
    title: "CBB v2 opener-gap spreads",
    result: "miss",
    legs: [
      { name: "Hofstra @ Saint Mary's", market: "spread (Hofstra +22.5)", side: "over", line: -22.5, actual: -10, result: "hit" },
      { name: "Pitt @ Missouri", market: "spread (Missouri -7.5)", side: "over", line: 7.5, actual: -13, result: "miss" },
    ],
  },
  {
    // Placed on Hard Rock as a free promo pick (4-leg SGP at 12.30x), built at halftime (CAR 17-7) as full-game "reach" numbers.
    // Missed only on Egbuka, who was held without a 2H catch until garbage time (74). Mayfield 323, Otton 60, Hubbard 3 TDs.
    date: "2026-11-30",
    title: "Placed: MNF CAR@TB halftime 4-leg SGP (free pick, 12.30x)",
    result: "miss",
    legs: [
      { name: "Baker Mayfield", market: "passing yards", side: "over", line: 249.5, actual: 323, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Emeka Egbuka", market: "receiving yards", side: "over", line: 89.5, actual: 74, result: "miss", lean: { sport: "nfl", p: 0.58 } },
      { name: "Cade Otton", market: "receiving yards", side: "over", line: 39.5, actual: 60, result: "hit", lean: { sport: "nfl", p: 0.57 } },
      { name: "Chuba Hubbard", market: "2+ touchdowns", side: "over", line: 1.5, actual: 3, result: "hit", lean: { sport: "nfl", p: 0.35 } },
    ],
  },
  {
    // Placed on Chalkboard with the 3s-count-as-4 promo. Hauser (promo 8 vs 9.5) played 14 minutes in a 24-point Boston win.
    // Risacher was not on either NO/SAC roster (void). Every other leg hit; Dobson's game ended 1-0 in OT.
    date: "2026-11-30",
    title: "Placed: Chalkboard NBA + NHL (3s = 4 pts promo)",
    result: "miss",
    legs: [
      { name: "Sam Hauser", market: "points (3s count 4)", side: "over", line: 9.5, actual: 8, result: "miss", lean: { sport: "nba", p: 0.67 } },
      { name: "Walker Kessler", market: "rebounds", side: "over", line: 9.5, actual: 12, result: "hit", lean: { sport: "nba", p: 0.62 } },
      { name: "Alperen Sengun", market: "threes", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nba", p: 0.62 } },
      { name: "Neemias Queta", market: "assists", side: "over", line: 1.5, actual: 2, result: "hit" },
      { name: "Derrick White", market: "threes", side: "under", line: 2.5, actual: 2, result: "hit", lean: { sport: "nba", p: 0.585 } },
      { name: "Zaccharie Risacher", market: "assists", side: "under", line: 1.5, actual: null, result: "void" },
      { name: "Noah Dobson", market: "points", side: "under", line: 0.5, actual: 0, result: "hit", lean: { sport: "nhl", p: 0.68 } },
    ],
  },
  {
    // Placed on Chalkboard after Castle and Caruso were not offered; the optional Irving TD also scored (twice).
    date: "2026-11-30",
    title: "Placed: Chalkboard NBA + MNF (Queta, Young, Otton)",
    result: "hit",
    legs: [
      { name: "Neemias Queta", market: "assists", side: "over", line: 1.5, actual: 2, result: "hit", price: -172, lean: { sport: "nba", p: 0.59 } },
      { name: "Bryce Young", market: "passing yards", side: "over", line: 237.5, actual: 304, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Cade Otton", market: "receptions", side: "over", line: 2.5, actual: 5, result: "hit", lean: { sport: "nfl", p: 0.6 } },
    ],
  },
  {
    // Built on injuries (3 TB DBs out, 2 CAR LBs out, Jalen McMillan inactive) and goal-line roles. Both TD legs hit (Irving 2, Hubbard 3);
    // Metchie had one 5-yard catch.
    date: "2026-11-30",
    title: "MNF CAR@TB 4-man + Irving/Hubbard TDs",
    result: "miss",
    legs: [
      { name: "Bryce Young", market: "passing yards", side: "over", line: 237.5, actual: 304, result: "hit" },
      { name: "John Metchie III", market: "receiving yards", side: "over", line: 8.5, actual: 5, result: "miss", lean: { sport: "nfl", p: 0.66 } },
      { name: "Cade Otton", market: "receptions", side: "over", line: 2.5, actual: 5, result: "hit" },
      { name: "Bucky Irving", market: "anytime touchdown", side: "over", line: 0.5, actual: 2, result: "hit", lean: { sport: "nfl", p: 0.55 } },
      { name: "Chuba Hubbard", market: "anytime touchdown (add-on)", side: "over", line: 0.5, actual: 3, result: "hit", lean: { sport: "nfl", p: 0.42 } },
    ],
  },
  {
    // Bowers and Boston both inactive as expected. Las Vegas ran early (0-0 into the 2nd quarter) and won 16-13; Tucker and Sampson missed by game flow, and Cleveland's only TD went to Jeudy.
    date: "2026-11-29",
    title: "SNF LV@CLE 5-man (receiving overs + Judkins TD)",
    result: "miss",
    legs: [
      { name: "Ashton Jeanty", market: "receiving yards", side: "over", line: 30.5, actual: 66, result: "hit", lean: { sport: "nfl", p: 0.63 } },
      { name: "Michael Mayer", market: "receptions", side: "over", line: 2.5, actual: 5, result: "hit", lean: { sport: "nfl", p: 0.62 } },
      { name: "Tre Tucker", market: "receptions", side: "over", line: 2.5, actual: 1, result: "miss", lean: { sport: "nfl", p: 0.6 } },
      { name: "Dylan Sampson", market: "receiving yards", side: "over", line: 23.5, actual: 20, result: "miss", lean: { sport: "nfl", p: 0.58 } },
      { name: "Quinshon Judkins", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.45 } },
    ],
  },
  {
    // Built at halftime of the 1 PM games from game flow; 2H lines were our estimates (Hard Rock's 2H menu not reachable).
    // The four core legs all hit (about +1000); the optional Taylor 2H TD add-on missed. Swap-ins London (36 vs 35.5) and Tate (79 vs 30.5) also hit.
    date: "2026-11-29",
    title: "1 PM halftime 2H slip (4 games), estimated lines",
    result: "hit",
    legs: [
      { name: "Jonathan Taylor", market: "2H rush + rec yards", side: "over", line: 55.5, actual: 58, result: "hit" },
      { name: "Trevor Lawrence", market: "2H passing yards", side: "under", line: 95.5, actual: 91, result: "hit" },
      { name: "Cam Ward", market: "2H passing yards", side: "over", line: 110.5, actual: 159, result: "hit" },
      { name: "Bijan Robinson", market: "2H rush + rec yards", side: "over", line: 50.5, actual: 87, result: "hit" },
    ],
  },
  {
    // Optional booster on the halftime slip: Indy's only 2H rushing TD went to Richardson.
    date: "2026-11-29",
    title: "1 PM halftime 2H slip + Jonathan Taylor 2H TD add-on",
    result: "miss",
    legs: [
      { name: "Jonathan Taylor", market: "2H anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss" },
    ],
  },
  {
    // Placed on Kalshi (6-market combo, $4.81 to win $79.11, bought at halftime 24-5). Missed on the two legs flagged as weakest:
    // Warren needed 31 2H yards at 2.4 a carry (got 22), and Denver's offense never reached the end zone.
    date: "2026-11-27",
    title: "Placed: Kalshi DEN@PIT 6-market combo",
    result: "miss",
    legs: [
      { name: "Steelers", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.91 } },
      { name: "Mason Rudolph", market: "passing yards", side: "under", line: 199.5, actual: 142, result: "hit", lean: { sport: "nfl", p: 0.88 } },
      { name: "Jaylen Waddle", market: "receiving yards", side: "over", line: 29.5, actual: 53, result: "hit", lean: { sport: "nfl", p: 0.72 } },
      { name: "Jaylen Warren", market: "rush + rec yards", side: "over", line: 54.5, actual: 46, result: "miss", lean: { sport: "nfl", p: 0.48 } },
      { name: "Jonah Coleman", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nfl", p: 0.33 } },
      { name: "DEN@PIT", market: "total points", side: "under", line: 49.5, actual: 32, result: "hit", lean: { sport: "nfl", p: 0.6 } },
    ],
  },
  {
    // Halftime 24-5; lines are our estimates (Hard Rock's 2H menu was not reachable). Only the Coleman TD missed.
    // The no-TD alternative (Nix 2H pass yds over 115.5: 102; Coleman 2H rec over 12.5: 30) would have missed on Nix.
    date: "2026-11-27",
    title: "DEN@PIT 2H props (passing/receiving/TD), estimated lines",
    result: "miss",
    legs: [
      { name: "Mason Rudolph", market: "2H passing yards", side: "under", line: 80.5, actual: 38, result: "hit" },
      { name: "Jaylen Warren", market: "2H rush + rec yards", side: "over", line: 20.5, actual: 22, result: "hit" },
      { name: "Jaylen Waddle", market: "2H receiving yards", side: "over", line: 24.5, actual: 36, result: "hit" },
      { name: "Jonah Coleman", market: "2H anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss" },
    ],
  },
  {
    // Halftime 24-5; the two game lines were DraftKings live, the three 2H props our estimates. Not placed (Hard Rock lacked these markets).
    date: "2026-11-27",
    title: "DEN@PIT 2H slip (live spread/total + 2H volume props), estimated prop lines",
    result: "hit",
    legs: [
      { name: "Steelers", market: "live spread", side: "over", line: 11.5, actual: 22, result: "hit" },
      { name: "DEN@PIT", market: "total points (live)", side: "under", line: 47.5, actual: 32, result: "hit" },
      { name: "Jaylen Warren", market: "2H rushing attempts", side: "over", line: 7.5, actual: 10, result: "hit" },
      { name: "Jonah Coleman", market: "2H rushing yards", side: "under", line: 17.5, actual: 17, result: "hit" },
      { name: "Bo Nix", market: "2H passing attempts", side: "over", line: 19.5, actual: 22, result: "hit" },
    ],
  },
  {
    // Metcalf beat his under with a 22-yard TD in the 1st quarter; Denver trailing all day pushed Waddle over. Low unders on a team's No. 1 WR are now off the menu.
    date: "2026-11-27",
    title: "DEN@PIT 4-man (receiving unders)",
    result: "miss",
    legs: [
      { name: "Jaylen Waddle", market: "receiving yards", side: "under", line: 45.5, actual: 53, result: "miss" },
      { name: "Courtland Sutton", market: "receiving yards", side: "under", line: 26.5, actual: 4, result: "hit" },
      { name: "DK Metcalf", market: "receiving yards", side: "under", line: 27.5, actual: 36, result: "miss" },
      { name: "Pat Freiermuth", market: "receiving yards", side: "under", line: 22.5, actual: 1, result: "hit" },
      { name: "Jonah Coleman", market: "rushing yards (swap option)", side: "under", line: 75.5, actual: 26, result: "hit" },
      { name: "Jonah Coleman", market: "anytime touchdown (add-on)", side: "over", line: 0.5, actual: 0, result: "miss" },
    ],
  },
  {
    // Placed on Chalkboard with the $5 free entry (5 picks, 8.2x). Adebayo dropped (7 rebounds: would have missed).
    date: "2026-11-27",
    title: "Placed: Chalkboard NHL + NBA 5-pick (free entry)",
    result: "miss",
    legs: [
      { name: "Matthew Tkachuk", market: "points", side: "over", line: 0.5, actual: 2, result: "hit", lean: { sport: "nhl", p: 0.74 } },
      { name: "Brandon Hagel", market: "shots on goal", side: "over", line: 2.5, actual: 1, result: "miss", lean: { sport: "nhl", p: 0.7 } },
      { name: "Brock Boeser", market: "points", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nhl", p: 0.69 } },
      { name: "Kirill Kaprizov", market: "assists", side: "over", line: 0.5, actual: 0, result: "miss", lean: { sport: "nhl", p: 0.67 } },
      { name: "Davion Mitchell", market: "assists", side: "over", line: 6.5, actual: 9, result: "hit", lean: { sport: "nba", p: 0.64 } },
    ],
  },
  {
    // Placed on Hard Rock (5 legs at +840). Avdija went 0-for-6 from three; Larsson had 1 rebound in 30 minutes.
    date: "2026-11-27",
    title: "Placed: Hard Rock NBA Slip B (GS@POR, MIA@NY, LAL@SA)",
    result: "miss",
    legs: [
      { name: "Donovan Clingan", market: "assists", side: "over", line: 1.5, actual: 2, result: "hit", price: -171, lean: { sport: "nba", p: 0.59 } },
      { name: "Deni Avdija", market: "threes", side: "over", line: 1.5, actual: 0, result: "miss", price: -157, lean: { sport: "nba", p: 0.57 } },
      { name: "Pelle Larsson", market: "rebounds", side: "over", line: 2.5, actual: 1, result: "miss", price: -149, lean: { sport: "nba", p: 0.56 } },
      { name: "Davion Mitchell", market: "threes", side: "over", line: 1.5, actual: 1, result: "miss", price: -164, lean: { sport: "nba", p: 0.58 } },
      { name: "Victor Wembanyama", market: "assists", side: "under", line: 3.5, actual: 2, result: "hit", lean: { sport: "nba", p: 0.59 } },
    ],
  },
  {
    // Not placed (Hard Rock +393 for 4; Chalkboard only 3.22x). Camara hit 4 threes; the 5th/6th add-ons Castle and Wiggins both hit.
    date: "2026-11-27",
    title: "NBA Slip A (book juice + last-10 logs) with Castle/Wiggins add-ons",
    result: "miss",
    legs: [
      { name: "Bam Adebayo", market: "threes", side: "under", line: 1.5, actual: 1, result: "hit", price: -224, lean: { sport: "nba", p: 0.65 } },
      { name: "Bobby Portis", market: "threes", side: "over", line: 0.5, actual: 1, result: "hit", price: -210, lean: { sport: "nba", p: 0.64 } },
      { name: "Toumani Camara", market: "threes", side: "under", line: 2.5, actual: 4, result: "miss", price: -195, lean: { sport: "nba", p: 0.62 } },
      { name: "Victor Wembanyama", market: "threes", side: "over", line: 1.5, actual: 2, result: "hit", price: -183, lean: { sport: "nba", p: 0.61 } },
      { name: "Stephon Castle", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit", price: -159, lean: { sport: "nba", p: 0.575 } },
      { name: "Andrew Wiggins", market: "threes", side: "over", line: 0.5, actual: 1, result: "hit", price: -221, lean: { sport: "nba", p: 0.65 } },
    ],
  },
  {
    // Placed on Hard Rock (SGP Max, $10 at +1553). Lost only on Mahomes: the rain forecast (found later that day) argued against his over, and it was not pulled from this slip.
    date: "2026-11-26",
    title: "Placed: Hard Rock 6-leg SGP Max (Gibbs, Cook, Emmett, Javonte TDs + Gibbs yards + Mahomes)",
    result: "miss",
    legs: [
      { name: "Jahmyr Gibbs", market: "rushing yards", side: "over", line: 92.5, actual: 205, result: "hit", lean: { sport: "nfl", p: 0.62 } },
      { name: "Jahmyr Gibbs", market: "anytime touchdown", side: "over", line: 0.5, actual: 3, result: "hit", lean: { sport: "nfl", p: 0.66 } },
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.64 } },
      { name: "Emmett Johnson", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.45 } },
      { name: "Patrick Mahomes", market: "passing yards", side: "over", line: 236.5, actual: 174, result: "miss", lean: { sport: "nfl", p: 0.6 } },
      { name: "Javonte Williams", market: "anytime touchdown", side: "over", line: 0.5, actual: 3, result: "hit", price: -185, lean: { sport: "nfl", p: 0.58 } },
    ],
  },
  {
    // Placed on Chalkboard ($10 free entry, 5 picks, 4.35x): WON $43.50. Chalkboard's lines were softer than DraftKings' on three picks.
    date: "2026-11-26",
    title: "Placed: Chalkboard KC@BUF 5-pick (won 4.35x)",
    result: "hit",
    legs: [
      { name: "Emmett Johnson", market: "rushing yards", side: "under", line: 89.5, actual: 72, result: "hit", lean: { sport: "nfl", p: 0.68 } },
      { name: "Travis Kelce", market: "receptions", side: "under", line: 4.5, actual: 4, result: "hit", lean: { sport: "nfl", p: 0.65 } },
      { name: "Keon Coleman", market: "receiving yards", side: "under", line: 29.5, actual: 0, result: "hit", lean: { sport: "nfl", p: 0.62 } },
      { name: "Khalil Shakir", market: "receiving yards", side: "over", line: 29.5, actual: 33, result: "hit", lean: { sport: "nfl", p: 0.62 } },
      { name: "James Cook III", market: "rush + rec touchdowns", side: "over", line: 0.5, actual: 1, result: "hit", lean: { sport: "nfl", p: 0.64 } },
    ],
  },
  {
    // Picked from season TD logs + workload checks; Hurts on IR, Walker out.
    date: "2026-11-26",
    title: "Thanksgiving anytime TD 4-man",
    result: "hit",
    legs: [
      { name: "Jahmyr Gibbs", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Javonte Williams", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Emmett Johnson", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
    ],
  },
  {
    // Rain in Buffalo held Mahomes to 174.
    date: "2026-11-26",
    title: "Thanksgiving 3 player props",
    result: "miss",
    legs: [
      { name: "Patrick Mahomes", market: "passing yards", side: "over", line: 236.5, actual: 174, result: "miss" },
      { name: "Saquon Barkley", market: "rushing yards", side: "under", line: 66.5, actual: 7, result: "hit", lean: { sport: "nfl", p: 0.6 } },
      { name: "Jahmyr Gibbs", market: "rushing yards", side: "over", line: 93.5, actual: 205, result: "hit" },
    ],
  },
  {
    // Rain game (BUF 13-10). Cook more 87.5 (unavailable on Chalkboard) ran for 117.
    date: "2026-11-26",
    title: "KC@BUF Chalkboard 4-man (Shakir swapped in for Cook)",
    result: "miss",
    legs: [
      { name: "Emmett Johnson", market: "rushing yards", side: "under", line: 81.5, actual: 72, result: "hit" },
      { name: "Travis Kelce", market: "receptions", side: "under", line: 4.5, actual: 4, result: "hit" },
      { name: "Keon Coleman", market: "receiving yards", side: "under", line: 21.5, actual: 0, result: "hit" },
      { name: "Khalil Shakir", market: "receiving yards", side: "over", line: 36.5, actual: 33, result: "miss" },
    ],
  },
  {
    // Model gap 8+ rule; small singles recommended.
    date: "2026-11-26",
    title: "CBB totals (team model, weak edge)",
    result: "miss",
    legs: [
      { name: "Saint Mary's vs UCLA", market: "total points", side: "over", line: 152.5, actual: 155, result: "hit" },
      { name: "Jax State vs UC Davis", market: "total points", side: "over", line: 137.5, actual: 131, result: "miss" },
      { name: "Alabama vs Kansas St", market: "total points", side: "under", line: 169.5, actual: 195, result: "miss" },
    ],
  },
  {
    // Thresholds from recent logs; Juzenas did not play.
    date: "2026-11-26",
    title: "CBB player picks (game logs, no lines)",
    result: "miss",
    legs: [
      { name: "Mantas Juzenas", market: "rebounds", side: "over", line: 7.5, actual: null, result: "void" },
      { name: "Donovan Dent", market: "assists", side: "over", line: 7.5, actual: 9, result: "hit", lean: { sport: "nba", p: 0.62 } },
      { name: "Abdi Bashir Jr.", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss", lean: { sport: "nba", p: 0.62 } },
      { name: "Quinn Ellis", market: "assists", side: "over", line: 6.5, actual: 6, result: "miss", lean: { sport: "nba", p: 0.6 } },
    ],
  },
  {
    // Nov 25. Heavy-juice sides (59-64% per DraftKings) that also hit 8+ of the last 10. Sabonis was the optional 5th leg.
    date: "2026-11-25",
    title: "SAC@GS 4-man (+ optional Sabonis)",
    result: "miss",
    legs: [
      { name: "Brandin Podziemski", market: "assists", side: "under", line: 4.5, actual: 6, result: "miss", price: -167, opposite: 126 },
      { name: "Emanuel Sharp", market: "threes", side: "under", line: 1.5, actual: 3, result: "miss", price: -216, opposite: 162 },
      { name: "Will Richard", market: "threes", side: "over", line: 0.5, actual: 1, result: "hit", price: -201, opposite: 151 },
      { name: "De'Andre Hunter", market: "assists", side: "over", line: 1.5, actual: 3, result: "hit", price: -177, opposite: 134 },
      { name: "Domantas Sabonis", market: "assists", side: "under", line: 5.5, actual: 6, result: "miss", price: -160, opposite: 121 },
    ],
  },
  {
    // Second pass dropped Smack under and Corum over 55.5; Corum ran for 184. Watson left injured in the 1st half.
    date: "2026-11-25",
    title: "GB@LAR 4-man (after the second pass)",
    result: "miss",
    legs: [
      { name: "Tucker Kraft", market: "receptions", side: "under", line: 4.5, actual: 3, result: "hit" },
      { name: "Matthew Golden", market: "receptions", side: "over", line: 5.5, actual: 1, result: "miss" },
      { name: "Jordan Love", market: "passing yards", side: "over", line: 273.5, actual: 198, result: "miss" },
      { name: "Matthew Stafford", market: "passing yards", side: "under", line: 238.5, actual: 140, result: "hit" },
    ],
  },
  {
    // Singles recommended: 2 of 3 cashed.
    date: "2026-11-25",
    title: "GB@LAR anytime TDs",
    result: "miss",
    legs: [
      { name: "Blake Corum", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Matthew Golden", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss" },
      { name: "Christian Watson", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
    ],
  },
  {
    // Green Bay was shut out in the 2nd half; Golden and Kyren had no 2nd-half catches.
    date: "2026-11-25",
    title: "GB@LAR 2H slip (after Watson injury)",
    result: "miss",
    legs: [
      { name: "Packers at Rams", market: "2H total points", side: "over", line: 9.5, actual: 13, result: "hit" },
      { name: "Matthew Golden", market: "receptions", side: "over", line: 1.5, actual: 1, result: "miss" },
      { name: "Kyren Williams", market: "receptions", side: "over", line: 4.5, actual: 4, result: "miss" },
      { name: "Matthew Stafford", market: "passing yards", side: "under", line: 238.5, actual: 140, result: "hit" },
    ],
  },
  {
    // Nov 24. The two sides DraftKings juiced hardest (about 60%) that also hit 8+ of the last 10. Tatum over 2.5 threes was the named alternate (hit, 6).
    date: "2026-11-24",
    title: "NBA 2 most-confident: Gordon under 2.5 assists + Dybantsa under 1.5 threes",
    result: "miss",
    legs: [
      { name: "Aaron Gordon", market: "assists", side: "under", line: 2.5, actual: 3, result: "miss", price: -182, opposite: 137 },
      { name: "AJ Dybantsa", market: "threes", side: "under", line: 1.5, actual: 2, result: "miss", price: -171, opposite: 129 },
    ],
  },
  {
    // Game logs + sims + wind; Burrow under 305.5 was swapped out and would have hit (300). Stevens kicked 5 field goals.
    date: "2026-11-23",
    title: "MNF CIN@WSH Chalkboard (final version)",
    result: "miss",
    legs: [
      { name: "Antonio Williams", market: "receptions", side: "under", line: 3.5, actual: 9, result: "miss" },
      { name: "Chig Okonkwo", market: "receptions", side: "under", line: 4.5, actual: 4, result: "hit" },
      { name: "Drew Stevens", market: "kicking points", side: "under", line: 7.5, actual: 16, result: "miss" },
      { name: "Stefon Diggs", market: "receiving yards", side: "under", line: 54.5, actual: 45, result: "hit" },
    ],
  },
  {
    // Washington won 22-20; Cincinnati scored two TDs (Higgins, Colbie Young).
    date: "2026-11-23",
    title: "MNF CIN@WSH anytime TDs (live at kickoff)",
    result: "miss",
    legs: [
      { name: "Ja'Marr Chase", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss" },
      { name: "Mike Gesicki", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss" },
      { name: "Tee Higgins", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
    ],
  },
  {
    // Game-log leans, no model p.
    date: "2026-11-22",
    title: "JAX@NYG 5-man (game-log leans)",
    result: "miss",
    legs: [
      { name: "Cam Skattebo", market: "rushing yards", side: "over", line: 57.5, actual: 34, result: "miss" },
      { name: "Jakobi Meyers", market: "receptions", side: "under", line: 3.5, actual: 4, result: "miss" },
      { name: "Bhayshul Tuten", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss" },
      { name: "Dominic Zvada", market: "kicking points", side: "over", line: 5.5, actual: 11, result: "hit" },
      { name: "Isaiah Likely", market: "receiving yards", side: "over", line: 46.5, actual: 35, result: "miss" },
    ],
  },
  {
    // Sides the book juiced to 59%+ that also hit 7+ of the last 10.
    date: "2026-11-19",
    title: "Chalkboard pick'em: 5 NBA + 1 NFL (book juice + last-10 logs)",
    result: "miss",
    legs: [
      { name: "Mikal Bridges", market: "threes", side: "under", line: 1.5, actual: 2, result: "miss" },
      { name: "Rui Hachimura", market: "assists", side: "under", line: 1.5, actual: 2, result: "miss" },
      { name: "Cedric Coward", market: "threes", side: "over", line: 1.5, actual: 5, result: "hit" },
      { name: "Jerami Grant", market: "rebounds", side: "under", line: 2.5, actual: 0, result: "hit" },
      { name: "Derrick Jones Jr.", market: "assists", side: "under", line: 1.5, actual: 1, result: "hit" },
      { name: "Jonathan Taylor", market: "rushing yards", side: "over", line: 52.5, actual: 21, result: "miss" },
    ],
  },
  {
    // Houston won 26-3 and ran the clock: the blowout risk flagged at the time.
    date: "2026-11-19",
    title: "TNF IND@HOU 5-man (game-log leans)",
    result: "miss",
    legs: [
      { name: "Jonathan Taylor", market: "rushing yards", side: "over", line: 52.5, actual: 21, result: "miss" },
      { name: "C.J. Stroud", market: "passing yards", side: "over", line: 253.5, actual: 194, result: "miss" },
      { name: "Ka'imi Fairbairn", market: "kicking points", side: "over", line: 8.5, actual: 6, result: "miss" },
      { name: "Spencer Shrader", market: "kicking points", side: "over", line: 6.5, actual: 3, result: "miss" },
      { name: "Nico Collins", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
    ],
  },
  {
    // Nov 18. Model (centered, debiased) and last-10 game logs both had to agree. Horford sat and his leg was dropped.
    date: "2026-11-18",
    title: "NBA 3-leg + 4-leg (Risacher, SGA, Brazile, DeRozan)",
    result: "miss",
    legs: [
      { name: "Zaccharie Risacher", market: "rebounds", side: "over", line: 3.5, actual: 3, result: "miss", model: { sport: "nba", key: "reb", p: 0.458 }, price: 129 },
      { name: "Shai Gilgeous-Alexander", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss", model: { sport: "nba", key: "threes", p: 0.434 }, price: 136 },
      { name: "Trevon Brazile", market: "points", side: "over", line: 4.5, actual: 0, result: "miss", model: { sport: "nba", key: "pts", p: 0.597 }, price: -137 },
      { name: "DeMar DeRozan", market: "pts+reb+ast", side: "over", line: 12.5, actual: 22, result: "hit", model: { sport: "nba", key: "pra", p: 0.517 }, price: -105 },
    ],
  },
  {
    date: "2026-11-16",
    title: "NBA 4-leg overs (centered + debiased model)",
    result: "miss",
    legs: [
      { name: "Bobby Portis", market: "rebounds", side: "over", line: 4.5, actual: 6, result: "hit", model: { sport: "nba", key: "reb", p: 0.483 }, price: 114 },
      { name: "Donovan Mitchell", market: "assists", side: "over", line: 5.5, actual: 4, result: "miss", model: { sport: "nba", key: "ast", p: 0.484 }, price: 108 },
      { name: "Jamal Murray", market: "rebounds", side: "over", line: 4.5, actual: 4, result: "miss", model: { sport: "nba", key: "reb", p: 0.464 }, price: 118 },
      { name: "Cedric Coward", market: "rebounds", side: "over", line: 7.5, actual: 8, result: "hit", model: { sport: "nba", key: "reb", p: 0.473 }, price: 113 },
    ],
  },
  {
    // Picked from this season's game logs, not the sim (the NFL model does not beat the line). The first draft's Henry over 81.5 and Andrews under 2.5 were dropped after the double-check; both would have lost (10 yards; 8 catches).
    date: "2026-11-16",
    title: "MNF LAC@BAL slip (game-log leans, after the double-check)",
    result: "miss",
    legs: [
      { name: "Zay Flowers", market: "receiving yards", side: "under", line: 75.5, actual: 74, result: "hit" },
      { name: "Rashod Bateman", market: "receptions", side: "under", line: 2.5, actual: 3, result: "miss" },
      { name: "Derrick Henry", market: "rushing yards", side: "under", line: 81.5, actual: 10, result: "hit" },
      { name: "Omarion Hampton", market: "rushing yards", side: "over", line: 34.5, actual: 105, result: "hit" },
      { name: "Omarion Hampton", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Riley Patterson", market: "kicking points", side: "under", line: 7.5, actual: 8, result: "miss" },
      { name: "Cameron Dicker", market: "kicking points", side: "over", line: 6.5, actual: 11, result: "hit" },
    ],
  },
  {
    // Picked with the old model, before anchoring and centering. Spears broke a 14-yard run in the 1st half.
    date: "2026-11-15",
    title: "Placed (+5880): JAX@TEN SGP + 4 receptions unders",
    result: "miss",
    legs: [
      { name: "Wan'Dale Robinson", market: "receptions", side: "over", line: 4.5, actual: 3, result: "miss", model: { sport: "nfl", key: "rec", p: 0.677 } },
      { name: "Bhayshul Tuten", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd", p: 0.57 } },
      { name: "Tyjae Spears", market: "rushing yards", side: "under", line: 12.5, actual: 28, result: "miss", model: { sport: "nfl", key: "rush-under", p: 0.768 } },
      { name: "Brock Bowers", market: "receptions", side: "under", line: 5.5, actual: 2, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.652 } },
      { name: "Caleb Douglas", market: "receptions", side: "under", line: 3.5, actual: 3, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.671 } },
      { name: "Darnell Washington", market: "receptions", side: "under", line: 2.5, actual: 1, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.672 } },
      { name: "DJ Moore", market: "receptions", side: "under", line: 3.5, actual: 4, result: "miss", model: { sport: "nfl", key: "rec-under", p: 0.647 } },
    ],
  },
  {
    // Second-half legs from the fast engine with lines anchored to DraftKings.
    date: "2026-11-15",
    title: "JAX@TEN 2H confident 5",
    result: "miss",
    legs: [
      { name: "Jaguars at Titans", market: "2H total points", side: "over", line: 9.5, actual: 37, result: "hit", model: { sport: "nfl", key: "total-2h", p: 0.931 } },
      { name: "Wan'Dale Robinson", market: "2H receptions", side: "over", line: 0.5, actual: 0, result: "miss", model: { sport: "nfl", key: "rec-2h", p: 0.896 } },
      { name: "Brenton Strange", market: "2H receptions", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "rec-2h", p: 0.809 } },
      { name: "Jakobi Meyers", market: "2H receptions", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "rec-2h", p: 0.8 } },
      { name: "Trevor Lawrence", market: "2H passing yards", side: "over", line: 79.5, actual: 118, result: "hit", model: { sport: "nfl", key: "passyd-2h", p: 0.695 } },
    ],
  },
  {
    date: "2026-11-15",
    title: "NFL + NBA 6-man, first version (under-biased; told not to place)",
    result: "miss",
    legs: [
      { name: "George Kittle", market: "receptions", side: "under", line: 5.5, actual: 6, result: "miss", model: { sport: "nfl", key: "rec-under", p: 0.564 } },
      { name: "Drew Lock", market: "passing yards", side: "under", line: 203.5, actual: 240, result: "miss", model: { sport: "nfl", key: "passyd-under", p: 0.561 } },
      { name: "Dylan Harper", market: "pts+reb+ast", side: "under", line: 29.5, actual: 44, result: "miss", model: { sport: "nba", key: "pra-under", p: 0.564 }, price: -119 },
      { name: "Myles Turner", market: "pts+reb+ast", side: "under", line: 18.5, actual: 16, result: "hit", model: { sport: "nba", key: "pra-under", p: 0.55 }, price: -120 },
      { name: "Anthony Davis", market: "threes", side: "under", line: 0.5, actual: 0, result: "hit", model: { sport: "nba", key: "threes-under", p: 0.518 }, price: -105 },
      { name: "Jayson Tatum", market: "threes", side: "under", line: 2.5, actual: 5, result: "miss", model: { sport: "nba", key: "threes-under", p: 0.494 }, price: 107 },
    ],
  },
  {
    date: "2026-11-15",
    title: "NFL + NBA 6-man, debiased version",
    result: "miss",
    legs: [
      { name: "George Kittle", market: "receptions", side: "under", line: 5.5, actual: 6, result: "miss" },
      { name: "DK Metcalf", market: "receptions", side: "under", line: 4.5, actual: 2, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.55 } },
      { name: "Reed Sheppard", market: "assists", side: "under", line: 3.5, actual: 6, result: "miss", model: { sport: "nba", key: "ast-under", p: 0.503 }, price: 105 },
      { name: "Jabari Smith Jr.", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss", model: { sport: "nba", key: "threes", p: 0.432 }, price: 137 },
      { name: "Tyler Herro", market: "assists", side: "under", line: 4.5, actual: 3, result: "hit", model: { sport: "nba", key: "ast-under", p: 0.475 }, price: 114 },
      { name: "Zaccharie Risacher", market: "rebounds", side: "over", line: 3.5, actual: 5, result: "hit", model: { sport: "nba", key: "reb", p: 0.479 }, price: 112 },
    ],
  },
  {
    // Nov 14. Market-anchored picks: the side DraftKings favored, kept only when both engines agreed. Randle had no threes prop and was swapped out.
    date: "2026-11-14",
    title: "NBA 6-leg: four threes unders + Wolf rebounds + Murray PRA",
    result: "miss",
    legs: [
      { name: "Kyrie Irving", market: "threes", side: "under", line: 3.5, actual: 7, result: "miss", model: { sport: "nba", key: "threes-under", p: 0.620 }, price: -155, opposite: 118 },
      { name: "Nikola Jokic", market: "threes", side: "under", line: 1.5, actual: 1, result: "hit", model: { sport: "nba", key: "threes-under", p: 0.604 }, price: -157, opposite: 119 },
      { name: "Andrew Wiggins", market: "threes", side: "under", line: 1.5, actual: 0, result: "hit", model: { sport: "nba", key: "threes-under", p: 0.567 }, price: -149, opposite: 113 },
      { name: "Jaden McDaniels", market: "threes", side: "under", line: 1.5, actual: 2, result: "miss", model: { sport: "nba", key: "threes-under", p: 0.581 }, price: -134, opposite: 102 },
      { name: "Danny Wolf", market: "rebounds", side: "over", line: 4.5, actual: 6, result: "hit", model: { sport: "nba", key: "reb", p: 0.608 }, price: -150, opposite: 114 },
      { name: "Jamal Murray", market: "pts+reb+ast", side: "over", line: 34.5, actual: 39, result: "hit", model: { sport: "nba", key: "pra", p: 0.587 }, price: -124, opposite: -106 },
    ],
  },
  {
    // Placed on Hard Rock. Curry, Butler, Porzingis and Moody were out; Spurs won 123-85.
    date: "2026-11-13",
    title: "Placed: GS@SA 4-leg SGP + Claxton over 2.5 assists + Wagler over 1.5 threes",
    result: "miss",
    legs: [
      { name: "De'Aaron Fox", market: "pts+reb+ast", side: "under", line: 23.5, actual: 13, result: "hit", model: { sport: "nba", key: "pra-under", p: 0.610 }, price: -113, opposite: -116 },
      { name: "Brandin Podziemski", market: "threes", side: "under", line: 2.5, actual: 2, result: "hit", model: { sport: "nba", key: "threes-under", p: 0.608 }, price: -118, opposite: -112 },
      { name: "Devin Vassell", market: "threes", side: "under", line: 1.5, actual: 0, result: "hit", model: { sport: "nba", key: "threes-under", p: 0.533 }, price: 104, opposite: -137 },
      { name: "Stephon Castle", market: "assists", side: "under", line: 5.5, actual: 6, result: "miss", model: { sport: "nba", key: "ast-under", p: 0.560 }, price: -105, opposite: -125 },
      { name: "Nic Claxton", market: "assists", side: "over", line: 2.5, actual: 2, result: "miss", model: { sport: "nba", key: "ast", p: 0.586 }, price: 142, opposite: -188 },
      { name: "Keaton Wagler", market: "threes", side: "over", line: 1.5, actual: 2, result: "hit", model: { sport: "nba", key: "threes", p: 0.513 }, price: 140, opposite: -186 },
    ],
  },
  {
    date: "2026-11-13",
    title: "Extra legs from the 7-leg version",
    result: "miss",
    legs: [
      { name: "Josh Giddey", market: "assists", side: "under", line: 8.5, actual: 14, result: "miss", model: { sport: "nba", key: "ast-under", p: 0.561 }, price: 101, opposite: -133 },
      { name: "Andrew Wiggins", market: "threes", side: "under", line: 1.5, actual: 1, result: "hit", model: { sport: "nba", key: "threes-under", p: 0.552 }, price: 106, opposite: -140 },
      { name: "Josh Green", market: "points", side: "under", line: 4.5, actual: 2, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.589 }, price: -108, opposite: -118 },
      { name: "Darius Acuff Jr.", market: "assists", side: "under", line: 6.5, actual: 6, result: "hit", model: { sport: "nba", key: "ast-under", p: 0.574 }, price: -105, opposite: -126 },
      { name: "Mario Hezonja", market: "pts+reb+ast", side: "under", line: 13.5, actual: 8, result: "hit", model: { sport: "nba", key: "pra-under", p: 0.575 }, price: -107, opposite: -123 },
    ],
  },
  // Nov 12. NBA legs priced off DraftKings main lines; TNF lines from DraftKings without prices. TNF inputs wrongly had Cam Skattebo out (ESPN injury feed); he played.
  {
    date: "2026-11-12",
    title: "NBA 4-leg unders (one per game)",
    result: "miss",
    legs: [
      { name: "Ja'Kobe Walter", market: "assists", side: "under", line: 1.5, actual: 0, result: "hit", model: { sport: "nba", key: "ast-under", p: 0.551 }, price: -102, opposite: -130 },
      { name: "Paul Reed", market: "rebounds", side: "under", line: 6.5, actual: 11, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.577 }, price: -104, opposite: -127 },
      { name: "Ayo Dosunmu", market: "rebounds", side: "under", line: 4.5, actual: 2, result: "hit", model: { sport: "nba", key: "reb-under", p: 0.609 }, price: -126, opposite: -104 },
      { name: "Sion James", market: "rebounds", side: "under", line: 3.5, actual: 8, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.578 }, price: -108, opposite: -121 },
    ],
  },
  {
    date: "2026-11-12",
    title: "NBA 6-leg unders",
    result: "miss",
    legs: [
      { name: "Ja'Kobe Walter", market: "assists", side: "under", line: 1.5, actual: 0, result: "hit" },
      { name: "Paul Reed", market: "rebounds", side: "under", line: 6.5, actual: 11, result: "miss" },
      { name: "Ayo Dosunmu", market: "rebounds", side: "under", line: 4.5, actual: 2, result: "hit" },
      { name: "Sion James", market: "rebounds", side: "under", line: 3.5, actual: 8, result: "miss" },
      { name: "AJ Dybantsa", market: "rebounds", side: "under", line: 5.5, actual: 8, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.596 }, price: -113, opposite: -116 },
      { name: "Jaden McDaniels", market: "rebounds", side: "under", line: 5.5, actual: 9, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.581 }, price: -118, opposite: -112 },
    ],
  },
  {
    date: "2026-11-12",
    title: "NBA unders listed but not on the cards",
    result: "miss",
    legs: [
      { name: "Dean Wade", market: "rebounds", side: "under", line: 4.5, actual: 5, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.624 }, price: -130, opposite: -101 },
      { name: "Oso Ighodaro", market: "points", side: "under", line: 6.5, actual: 2, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.605 }, price: -116, opposite: -110 },
    ],
  },
  {
    date: "2026-11-12",
    title: "TNF props (WSH @ NYG)",
    result: "miss",
    legs: [
      { name: "Stefon Diggs", market: "receptions", side: "over", line: 4.5, actual: 6, result: "hit", model: { sport: "nfl", key: "rec", p: 0.652 } },
      { name: "Rachaad White", market: "rushing yards", side: "over", line: 37.5, actual: 47, result: "hit", model: { sport: "nfl", key: "rush", p: 0.653 } },
      { name: "Austin Ekeler", market: "receptions", side: "under", line: 1.5, actual: 4, result: "miss", model: { sport: "nfl", key: "rec-under", p: 0.649 } },
      { name: "Malachi Fields", market: "receptions", side: "under", line: 2.5, actual: 3, result: "miss", model: { sport: "nfl", key: "rec-under", p: 0.633 } },
      { name: "Malik Nabers", market: "receptions", side: "under", line: 5.5, actual: 5, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.587 } },
    ],
  },
  {
    date: "2026-11-12",
    title: "TNF anytime TD pair: Diggs + White",
    result: "miss",
    legs: [
      { name: "Stefon Diggs", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd", p: 0.354 } },
      { name: "Rachaad White", market: "anytime touchdown", side: "over", line: 0.5, actual: 0, result: "miss", model: { sport: "nfl", key: "atd", p: 0.343 } },
    ],
  },
  {
    // Second-half legs come from the fast engine only (the play-by-play engine cannot start at halftime).
    date: "2026-11-12",
    title: "2H slip: Nabers 2H over 2.5 rec + Diggs 2H over 1.5 rec + Likely 2H TD",
    result: "miss",
    legs: [
      { name: "Malik Nabers", market: "2H receptions", side: "over", line: 2.5, actual: 2, result: "miss", model: { sport: "nfl", key: "rec-2h", p: 0.659 } },
      { name: "Stefon Diggs", market: "2H receptions", side: "over", line: 1.5, actual: 4, result: "hit", model: { sport: "nfl", key: "rec-2h", p: 0.566 } },
      { name: "Isaiah Likely", market: "2H anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd-2h", p: 0.395 } },
    ],
  },
  {
    date: "2026-11-12",
    title: "Confident 2H 5-man",
    result: "hit",
    legs: [
      { name: "Isaiah Likely", market: "2H receptions", side: "over", line: 0.5, actual: 4, result: "hit", model: { sport: "nfl", key: "rec-2h", p: 0.928 } },
      { name: "Commanders at Giants", market: "2H total points", side: "over", line: 10.5, actual: 28, result: "hit", model: { sport: "nfl", key: "total-2h", p: 0.891 } },
      { name: "Malik Nabers", market: "2H receptions", side: "over", line: 1.5, actual: 2, result: "hit", model: { sport: "nfl", key: "rec-2h", p: 0.853 } },
      { name: "Stefon Diggs", market: "2H receptions", side: "over", line: 0.5, actual: 4, result: "hit", model: { sport: "nfl", key: "rec-2h", p: 0.851 } },
      { name: "Cam Skattebo", market: "2H rushing yards", side: "over", line: 14.5, actual: 43, result: "hit", model: { sport: "nfl", key: "rush-2h", p: 0.767 } },
    ],
  },
  {
    // The user's own research, placed on Hard Rock. No model p, so it does not train calibration.
    // Curry left in the 1st quarter after 6 minutes; Hard Rock keeps props live once a player checks in.
    date: "2026-11-11",
    title: "Placed: GS@HOU SGP + Ziaire Williams + Ty Jerome (user's picks)",
    result: "miss",
    legs: [
      { name: "Brandin Podziemski", market: "pts+reb+ast", side: "over", line: 22.5, actual: 32, result: "hit" },
      { name: "Stephen Curry", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss" },
      { name: "Stephen Curry", market: "points", side: "over", line: 26.5, actual: 3, result: "miss" },
      { name: "Yaxel Lendeborg", market: "reb+ast", side: "over", line: 10.5, actual: 10, result: "miss" },
      { name: "Draymond Green", market: "reb+ast", side: "over", line: 10.5, actual: 12, result: "hit" },
      { name: "Ziaire Williams", market: "points", side: "over", line: 8.5, actual: 9, result: "hit", price: -115 },
      { name: "Ty Jerome", market: "points", side: "over", line: 19.5, actual: 22, result: "hit", price: -180 },
    ],
  },
  // Nov 11. First card priced off real DraftKings main lines (ESPN feed). Model p is the mean of both engines; graded legs carry the DK price.
  {
    date: "2026-11-11",
    title: "8 PM+ NBA 12-leg list (all legs I thought would hit)",
    result: "miss",
    legs: [
      { name: "Al Horford", market: "rebounds", side: "over", line: 3.5, actual: 1, result: "miss", model: { sport: "nba", key: "reb", p: 0.628 }, price: 112, opposite: -148 },
      { name: "Georges Niang", market: "pts+reb+ast", side: "over", line: 11.5, actual: 10, result: "miss", model: { sport: "nba", key: "pra", p: 0.592 }, price: -106, opposite: -124 },
      { name: "Yaxel Lendeborg", market: "pts+reb+ast", side: "under", line: 28.5, actual: 35, result: "miss", model: { sport: "nba", key: "pra-under", p: 0.632 }, price: -121, opposite: -109 },
      { name: "Tari Eason", market: "pts+reb+ast", side: "over", line: 14.5, actual: 9, result: "miss", model: { sport: "nba", key: "pra", p: 0.626 }, price: -129, opposite: -102 },
      { name: "Nic Claxton", market: "rebounds", side: "over", line: 5.5, actual: 6, result: "hit", model: { sport: "nba", key: "reb", p: 0.608 }, price: 114, opposite: -150 },
      { name: "Ryan Rollins", market: "rebounds", side: "over", line: 3.5, actual: 7, result: "hit", model: { sport: "nba", key: "reb", p: 0.598 }, price: 123, opposite: -163 },
      { name: "Jerami Grant", market: "pts+reb+ast", side: "over", line: 15.5, actual: 18, result: "hit", model: { sport: "nba", key: "pra", p: 0.628 }, price: -103, opposite: -128 },
      { name: "Cameron Boozer", market: "assists", side: "under", line: 4.5, actual: 5, result: "miss", model: { sport: "nba", key: "ast-under", p: 0.619 }, price: 120, opposite: -158 },
      { name: "Derik Queen", market: "pts+reb+ast", side: "over", line: 18.5, actual: 9, result: "miss", model: { sport: "nba", key: "pra", p: 0.652 }, price: -121, opposite: -108 },
      { name: "Danny Wolf", market: "assists", side: "under", line: 2.5, actual: 4, result: "miss", model: { sport: "nba", key: "ast-under", p: 0.612 }, price: -103, opposite: -128 },
      { name: "Tristan da Silva", market: "threes", side: "under", line: 2.5, actual: null, result: "void" },
      { name: "Aday Mara", market: "points", side: "under", line: 10.5, actual: 11, result: "miss", model: { sport: "nba", key: "pts-under", p: 0.648 }, price: -110, opposite: -116 },
    ],
  },
  {
    date: "2026-11-11",
    title: "GS@HOU 4-leg SGP",
    result: "miss",
    legs: [
      { name: "Al Horford", market: "rebounds", side: "over", line: 3.5, actual: 1, result: "miss" },
      { name: "Georges Niang", market: "pts+reb+ast", side: "over", line: 11.5, actual: 10, result: "miss" },
      { name: "Yaxel Lendeborg", market: "pts+reb+ast", side: "under", line: 28.5, actual: 35, result: "miss" },
      { name: "Tari Eason", market: "pts+reb+ast", side: "over", line: 14.5, actual: 9, result: "miss" },
    ],
  },
  {
    date: "2026-11-11",
    title: "6-leg: GS@HOU four + Claxton + Rollins",
    result: "miss",
    legs: [
      { name: "Al Horford", market: "rebounds", side: "over", line: 3.5, actual: 1, result: "miss" },
      { name: "Georges Niang", market: "pts+reb+ast", side: "over", line: 11.5, actual: 10, result: "miss" },
      { name: "Yaxel Lendeborg", market: "pts+reb+ast", side: "under", line: 28.5, actual: 35, result: "miss" },
      { name: "Tari Eason", market: "pts+reb+ast", side: "over", line: 14.5, actual: 9, result: "miss" },
      { name: "Nic Claxton", market: "rebounds", side: "over", line: 5.5, actual: 6, result: "hit" },
      { name: "Ryan Rollins", market: "rebounds", side: "over", line: 3.5, actual: 7, result: "hit" },
    ],
  },
  {
    date: "2026-11-11",
    title: "3-leg plus-money rebounds",
    result: "miss",
    legs: [
      { name: "Nic Claxton", market: "rebounds", side: "over", line: 5.5, actual: 6, result: "hit" },
      { name: "Ryan Rollins", market: "rebounds", side: "over", line: 3.5, actual: 7, result: "hit" },
      { name: "Al Horford", market: "rebounds", side: "over", line: 3.5, actual: 1, result: "miss" },
    ],
  },
  {
    // Mentioned as good value near 50%; graded so the scorecard sees them.
    date: "2026-11-11",
    title: "Value legs named but left off the list",
    result: "hit",
    legs: [
      { name: "Marcus Smart", market: "threes", side: "over", line: 1.5, actual: 2, result: "hit", model: { sport: "nba", key: "threes", p: 0.469 }, price: 159, opposite: -212 },
      { name: "De'Anthony Melton", market: "rebounds", side: "over", line: 3.5, actual: 4, result: "hit", model: { sport: "nba", key: "reb", p: 0.504 }, price: 125, opposite: -165 },
    ],
  },
  // Nov 10. Built, not confirmed placed. Prices are DraftKings via ESPN (Hard Rock was not readable); the legs were alternate lines, priced far past -115.
  {
    // Herro did not play and his leg voided.
    date: "2026-11-10",
    title: "3-SGP mega: Herro/Knicks, Peterson/Heat, Bane/Magic (Hard Rock +600)",
    result: "hit",
    legs: [
      { name: "Tyler Herro", market: "rebounds", side: "under", line: 4.5, actual: null, result: "void" },
      { name: "Knicks", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -1040, opposite: 670 },
      { name: "Darryn Peterson", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit", model: { sport: "nba", key: "threes", p: 0.607 }, price: -304 },
      { name: "Heat", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -406, opposite: 319 },
      { name: "Desmond Bane", market: "assists", side: "over", line: 2.5, actual: 4, result: "hit", model: { sport: "nba", key: "ast", p: 0.629 }, price: -199 },
      { name: "Magic", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -229, opposite: 190 },
    ],
  },
  {
    date: "2026-11-10",
    title: "NBA 4-leg (Hard Rock +443)",
    result: "hit",
    legs: [
      { name: "Jayson Tatum", market: "threes", side: "over", line: 1.5, actual: 3, result: "hit", model: { sport: "nba", key: "threes", p: 0.643 }, price: -367 },
      { name: "Tyler Herro", market: "rebounds", side: "under", line: 4.5, actual: null, result: "void" },
      { name: "Desmond Bane", market: "assists", side: "over", line: 2.5, actual: 4, result: "hit" },
      { name: "Jrue Holiday", market: "threes", side: "over", line: 1.5, actual: 2, result: "hit", model: { sport: "nba", key: "threes", p: 0.622 }, price: -253 },
    ],
  },
  {
    date: "2026-11-10",
    title: "SGP MIL@NY: Herro under 4.5 rebounds + Anunoby over 1.5 threes",
    result: "hit",
    legs: [
      { name: "Tyler Herro", market: "rebounds", side: "under", line: 4.5, actual: null, result: "void" },
      { name: "OG Anunoby", market: "threes", side: "over", line: 1.5, actual: 5, result: "hit", model: { sport: "nba", key: "threes", p: 0.613 }, price: -245 },
    ],
  },
  {
    date: "2026-11-10",
    title: "SGP BOS@PHI: Tatum + Pritchard over 1.5 threes",
    result: "hit",
    legs: [
      { name: "Jayson Tatum", market: "threes", side: "over", line: 1.5, actual: 3, result: "hit" },
      { name: "Payton Pritchard", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit", model: { sport: "nba", key: "threes", p: 0.605 }, price: -186, opposite: 141 },
    ],
  },
  {
    date: "2026-11-10",
    title: "SGP LAC@PHX: Jones Jr. over 3.5 rebounds + Brooks over 1.5 threes",
    result: "miss",
    legs: [
      { name: "Derrick Jones Jr.", market: "rebounds", side: "over", line: 3.5, actual: 3, result: "miss", model: { sport: "nba", key: "reb", p: 0.601 }, price: -293 },
      { name: "Dillon Brooks", market: "threes", side: "over", line: 1.5, actual: 0, result: "miss", model: { sport: "nba", key: "threes", p: 0.601 }, price: -153, opposite: 116 },
    ],
  },
  {
    date: "2026-11-10",
    title: "SGP MIA@UTAH: Peterson over 1.5 threes + Hayes over 4.5 rebounds",
    result: "miss",
    legs: [
      { name: "Darryn Peterson", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit" },
      { name: "Jaxson Hayes", market: "rebounds", side: "over", line: 4.5, actual: 2, result: "miss", model: { sport: "nba", key: "reb", p: 0.585 }, price: -418 },
    ],
  },
  {
    date: "2026-11-10",
    title: "SGP ORL@SAC: Bane over 2.5 + Black over 3.5 assists",
    result: "hit",
    legs: [
      { name: "Desmond Bane", market: "assists", side: "over", line: 2.5, actual: 4, result: "hit" },
      { name: "Anthony Black", market: "assists", side: "over", line: 3.5, actual: 5, result: "hit", model: { sport: "nba", key: "ast", p: 0.611 }, price: -300 },
    ],
  },
  {
    date: "2026-11-10",
    title: "SGP OKC@POR: Holiday + Gilgeous-Alexander over 1.5 threes",
    result: "miss",
    legs: [
      { name: "Jrue Holiday", market: "threes", side: "over", line: 1.5, actual: 2, result: "hit" },
      { name: "Shai Gilgeous-Alexander", market: "threes", side: "over", line: 1.5, actual: 0, result: "miss", model: { sport: "nba", key: "threes", p: 0.604 }, price: -250 },
    ],
  },
  // Nov 9. Model p is the mean of the fast and play-by-play engines. Prop prices on the SGPs were not posted to us, so only quoted prices are kept.
  {
    date: "2026-11-09",
    title: "MNF + NBA 6-man (Cade under 8.5 version)",
    result: "miss",
    legs: [
      { name: "James Cook III", market: "rushing yards", side: "over", line: 80.5, actual: 107, result: "hit", model: { sport: "nfl", key: "rush", p: 0.594 }, price: -110, opposite: -110 },
      { name: "James Cook III", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd", p: 0.566 }, price: -110, opposite: -110 },
      { name: "Cade Cunningham", market: "assists", side: "under", line: 8.5, actual: 7, result: "hit", model: { sport: "nba", key: "ast-under", p: 0.625 }, price: 100 },
      { name: "Cedric Coward", market: "rebounds", side: "over", line: 6.5, actual: 6, result: "miss", model: { sport: "nba", key: "reb", p: 0.532 }, price: -102, opposite: -118 },
      { name: "Mavericks", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -170, opposite: 143 },
      { name: "Donovan Mitchell", market: "threes", side: "over", line: 2.5, actual: 1, result: "miss", model: { sport: "nba", key: "threes", p: 0.537 }, price: -114, opposite: -106 },
    ],
  },
  {
    date: "2026-11-09",
    title: "SGP LAL@ATL: Reaves under 22.5 + Hawks ML",
    result: "miss",
    legs: [
      // Reaves did not play.
      { name: "Austin Reaves", market: "points", side: "under", line: 22.5, actual: null, result: "void" },
      { name: "Hawks", market: "moneyline", side: "over", line: 0.5, actual: 0, result: "miss", price: -119, opposite: 101 },
    ],
  },
  {
    date: "2026-11-09",
    title: "SGP CLE@CHA: Naz Reid over 1.5 threes + Cavaliers ML",
    result: "miss",
    legs: [
      { name: "Naz Reid", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit", model: { sport: "nba", key: "threes", p: 0.616 } },
      { name: "Cavaliers", market: "moneyline", side: "over", line: 0.5, actual: 0, result: "miss", price: -337, opposite: 270 },
    ],
  },
  {
    date: "2026-11-09",
    title: "SGP WSH@DET: Davis under 31.5 PRA + Duncan Robinson over 2.5 threes",
    result: "miss",
    legs: [
      { name: "Anthony Davis", market: "pts+reb+ast", side: "under", line: 31.5, actual: 58, result: "miss", model: { sport: "nba", key: "pra-under", p: 0.663 } },
      { name: "Duncan Robinson", market: "threes", side: "over", line: 2.5, actual: 4, result: "hit", model: { sport: "nba", key: "threes", p: 0.622 } },
    ],
  },
  // SGP MEM@TOR (Barnes under 33.5 PRA + Quickley under 5.5 assists) voided: neither played.
  {
    date: "2026-11-09",
    title: "SGP IND@DAL: Flagg over 5.5 rebounds + Mavericks ML",
    result: "hit",
    legs: [
      { name: "Cooper Flagg", market: "rebounds", side: "over", line: 5.5, actual: 10, result: "hit", model: { sport: "nba", key: "reb", p: 0.586 } },
      { name: "Mavericks", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit" },
    ],
  },
  {
    date: "2026-11-09",
    title: "SGP DEN@HOU: Jokic under 43.5 PRA + Rockets ML",
    result: "miss",
    legs: [
      { name: "Nikola Jokic", market: "pts+reb+ast", side: "under", line: 43.5, actual: 50, result: "miss", model: { sport: "nba", key: "pra-under", p: 0.637 } },
      { name: "Rockets", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -173, opposite: 146 },
    ],
  },
  {
    date: "2026-11-09",
    title: "SGP SA@PHX: Booker under 24.5 + Spurs ML",
    result: "miss",
    legs: [
      { name: "Devin Booker", market: "points", side: "under", line: 24.5, actual: 32, result: "miss", model: { sport: "nba", key: "pts-under", p: 0.577 } },
      { name: "Spurs", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -372, opposite: 296 },
    ],
  },
  {
    date: "2026-11-09",
    title: "SGP NO@GS: Podziemski over 1.5 threes + Bey over 3.5 rebounds",
    result: "miss",
    legs: [
      { name: "Brandin Podziemski", market: "threes", side: "over", line: 1.5, actual: 5, result: "hit", model: { sport: "nba", key: "threes", p: 0.615 } },
      { name: "Saddiq Bey", market: "rebounds", side: "over", line: 3.5, actual: 0, result: "miss", model: { sport: "nba", key: "reb", p: 0.609 } },
    ],
  },
  {
    // Built, not placed. Reaves and Barnes voided; legs are graded on the SGP cards above.
    date: "2026-11-09",
    title: "NBA 6-leg mega (one prop per game)",
    result: "miss",
    legs: [
      { name: "Austin Reaves", market: "points", side: "under", line: 22.5, actual: null, result: "void" },
      { name: "Naz Reid", market: "threes", side: "over", line: 1.5, actual: 4, result: "hit" },
      { name: "Anthony Davis", market: "pts+reb+ast", side: "under", line: 31.5, actual: 58, result: "miss" },
      { name: "Scottie Barnes", market: "pts+reb+ast", side: "under", line: 33.5, actual: null, result: "void" },
      { name: "Nikola Jokic", market: "pts+reb+ast", side: "under", line: 43.5, actual: 50, result: "miss" },
      { name: "Brandin Podziemski", market: "threes", side: "over", line: 1.5, actual: 5, result: "hit" },
    ],
  },
  {
    // The alternate pair in each game and the two extra mega legs. Built, not placed.
    date: "2026-11-09",
    title: "NBA alternate SGP legs",
    result: "miss",
    legs: [
      { name: "Pascal Siakam", market: "rebounds", side: "over", line: 5.5, actual: 9, result: "hit", model: { sport: "nba", key: "reb", p: 0.589 } },
      { name: "Dillon Brooks", market: "threes", side: "over", line: 1.5, actual: 1, result: "miss", model: { sport: "nba", key: "threes", p: 0.594 } },
      { name: "Onyeka Okongwu", market: "threes", side: "under", line: 1.5, actual: 2, result: "miss", model: { sport: "nba", key: "threes-under", p: 0.568 } },
      { name: "Evan Mobley", market: "rebounds", side: "over", line: 7.5, actual: 2, result: "miss", model: { sport: "nba", key: "reb", p: 0.579 } },
      { name: "Jamal Murray", market: "pts+reb+ast", side: "under", line: 33.5, actual: 42, result: "miss", model: { sport: "nba", key: "pra-under", p: 0.613 } },
      { name: "Miles Bridges", market: "assists", side: "over", line: 2.5, actual: 0, result: "miss", model: { sport: "nba", key: "ast", p: 0.58 } },
      { name: "Grizzlies at Raptors", market: "total points", side: "under", line: 227.5, actual: 220, result: "hit", model: { sport: "nba", key: "total-under", p: 0.508 }, price: -110, opposite: -110 },
      { name: "Wizards at Pistons", market: "total points", side: "under", line: 219.5, actual: 233, result: "miss", model: { sport: "nba", key: "total-under", p: 0.503 }, price: -110, opposite: -110 },
      { name: "Pelicans", market: "spread", side: "over", line: 11.5, actual: -51, result: "miss", price: -110, opposite: -110 },
    ],
  },
  // Nov 8. Model p is the mean of the fast and play-by-play engines.
  {
    date: "2026-11-08",
    title: "Week 10 NFL one-prop-per-game card (built, not placed whole)",
    result: "miss",
    legs: [
      { name: "Bijan Robinson", market: "rushing yards", side: "over", line: 96.5, actual: 100, result: "hit", model: { sport: "nfl", key: "rush", p: 0.629 }, price: -105 },
      { name: "Jonathan Taylor", market: "rushing yards", side: "under", line: 69.5, actual: 46, result: "hit", model: { sport: "nfl", key: "rush-under", p: 0.55 }, price: -105 },
      { name: "Cowboys at Colts", market: "total points", side: "under", line: 51.5, actual: 50, result: "hit", model: { sport: "nfl", key: "total-under", p: 0.59 }, price: -110, opposite: -110 },
      { name: "Travis Kelce", market: "receptions", side: "under", line: 4.5, actual: 4, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.728 }, price: -116, opposite: -104 },
      { name: "Jahmyr Gibbs", market: "rushing yards", side: "over", line: 98.5, actual: 74, result: "miss", model: { sport: "nfl", key: "rush", p: 0.6 }, price: -115, opposite: -105 },
      { name: "Denzel Boston", market: "receptions", side: "under", line: 3.5, actual: 6, result: "miss", model: { sport: "nfl", key: "rec-under", p: 0.713 }, price: -165 },
      // Emergency starter with no NFL snaps: the model had no rushing history and missed a mobile QB.
      { name: "Joe Milton", market: "rushing yards", side: "under", line: 22.5, actual: 64, result: "miss", model: { sport: "nfl", key: "rush-under", p: 0.807 }, price: -105, opposite: -115 },
      { name: "Stefon Diggs", market: "receiving yards", side: "over", line: 49.5, actual: 51, result: "hit", model: { sport: "nfl", key: "recyd", p: 0.683 }, price: -110, opposite: -110 },
      { name: "Bryce Young", market: "rushing yards", side: "under", line: 6.5, actual: 13, result: "miss", model: { sport: "nfl", key: "rush-under", p: 0.731 }, price: -100 },
      { name: "Dalton Schultz", market: "receptions", side: "under", line: 4.5, actual: 2, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.694 }, price: -167 },
      { name: "Rhamondre Stevenson", market: "receiving yards", side: "under", line: 25.5, actual: 46, result: "miss", model: { sport: "nfl", key: "recyd-under", p: 0.682 }, price: -115 },
      { name: "George Kittle", market: "receptions", side: "under", line: 6.5, actual: 4, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.835 }, price: -151 },
      { name: "Trey McBride", market: "receptions", side: "under", line: 7.5, actual: 7, result: "hit", model: { sport: "nfl", key: "rec-under", p: 0.704 }, price: -148 },
      { name: "Bucky Irving", market: "anytime touchdown", side: "over", line: 0.5, actual: 2, result: "hit", model: { sport: "nfl", key: "atd", p: 0.548 }, price: 106 },
    ],
  },
  {
    // Placed: card A with the Celtics moneyline in place of Tatum assists. McBride and Kittle are graded on the card above.
    date: "2026-11-08",
    title: "4 PM NFL + NBA 5-leg (placed, Celtics ML version)",
    result: "miss",
    legs: [
      { name: "Trey McBride", market: "receptions", side: "under", line: 7.5, actual: 7, result: "hit" },
      { name: "George Kittle", market: "receptions", side: "under", line: 6.5, actual: 4, result: "hit" },
      { name: "Giannis Antetokounmpo", market: "points", side: "under", line: 29.5, actual: 29, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.597 }, price: -102, opposite: -118 },
      { name: "Celtics", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -740, opposite: 527 },
      // Luka was ruled out; Austin Reaves scored 43 and the Lakers won 121-116.
      { name: "Pistons", market: "moneyline", side: "over", line: 0.5, actual: 0, result: "miss", price: -264, opposite: 217 },
    ],
  },
  // Nov 7, placed on Hard Rock. First card built with the consensus filter; model p is the mean of both engines.
  {
    date: "2026-11-07",
    title: "NBA 6-leg (placed), about +922",
    result: "miss",
    legs: [
      { name: "Nikola Jokic", market: "points", side: "under", line: 26.5, actual: 19, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.609 }, price: -118, opposite: -102 },
      { name: "Evan Mobley", market: "points", side: "under", line: 19.5, actual: 12, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.672 }, price: -115, opposite: -105 },
      { name: "Thunder", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -598, opposite: 443 },
      { name: "Warriors", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -273, opposite: 224 },
      { name: "Rockets", market: "moneyline", side: "over", line: 0.5, actual: 0, result: "miss", price: -270, opposite: 221 },
      { name: "Hawks", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -283, opposite: 231 },
    ],
  },
  // Nov 6. Model p is the mean of the fast and play-by-play engines. The play-by-play engine was
  // set aside as miscalibrated that night; it had Maxey 29%, Brown assists 37%, Luka assists 39%, and was closer.
  {
    date: "2026-11-06",
    title: "NBA 5-leg, Hard Rock +779",
    result: "miss",
    legs: [
      { name: "Tyrese Maxey", market: "points", side: "over", line: 25.5, actual: 17, result: "miss", model: { sport: "nba", key: "pts", p: 0.42 }, price: -108, opposite: -112 },
      { name: "Jaylen Brown", market: "assists", side: "over", line: 3.5, actual: 5, result: "hit", model: { sport: "nba", key: "ast", p: 0.469 }, price: 100 },
      { name: "76ers", market: "moneyline", side: "over", line: 0.5, actual: 0, result: "miss", price: -148, opposite: 124 },
      { name: "Luka Doncic", market: "assists", side: "over", line: 6.5, actual: 5, result: "miss", model: { sport: "nba", key: "ast", p: 0.491 } },
      { name: "Spurs", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -990, opposite: 650 },
    ],
  },
  {
    // Shared legs are graded once, on the card above.
    date: "2026-11-06",
    title: "NBA 6-leg spread-out version (option A)",
    result: "miss",
    legs: [
      { name: "Tyrese Maxey", market: "points", side: "over", line: 25.5, actual: 17, result: "miss" },
      { name: "Jaylen Brown", market: "assists", side: "over", line: 3.5, actual: 5, result: "hit" },
      { name: "Luka Doncic", market: "assists", side: "over", line: 6.5, actual: 5, result: "miss" },
      { name: "Spurs", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Mavericks", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -277, opposite: 227 },
      { name: "Celtics", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -344, opposite: 276 },
    ],
  },
  // Nov 5, both placed on Hard Rock. Model p is the mean of the fast and play-by-play engines
  // (they disagreed on several legs), after the live injury check with Tuten active.
  {
    date: "2026-11-05",
    title: "TNF 5-leg SGP, +1096, $10.26 to pay $122.70",
    result: "miss",
    legs: [
      { name: "Jaguars", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -550, opposite: 410 },
      { name: "Chris Rodriguez Jr.", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd", p: 0.319 }, price: 113 },
      { name: "Joe Fagnano", market: "passing yards", side: "over", line: 160.5, actual: 60, result: "miss", model: { sport: "nfl", key: "passyd", p: 0.581 } },
      { name: "Parker Washington", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd", p: 0.34 }, price: 156 },
      { name: "Derrick Henry", market: "rushing yards", side: "under", line: 71.5, actual: 57, result: "hit", model: { sport: "nfl", key: "rush-under", p: 0.606 } },
    ],
  },
  {
    date: "2026-11-05",
    title: "TNF + Heat-Warriors 2-game SGP, +1914",
    result: "miss",
    legs: [
      { name: "Trevor Lawrence", market: "passing touchdowns", side: "over", line: 1.5, actual: 1, result: "miss", model: { sport: "nfl", key: "passtd", p: 0.651 }, price: -133, opposite: 100 },
      { name: "Rashod Bateman", market: "receiving yards", side: "over", line: 13.5, actual: 6, result: "miss", model: { sport: "nfl", key: "recyd", p: 0.652 } },
      { name: "Stephen Curry", market: "points", side: "over", line: 25.5, actual: 29, result: "hit", model: { sport: "nba", key: "pts", p: 0.595 } },
      { name: "Warriors", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit", price: -281, opposite: 230 },
      { name: "De'Anthony Melton", market: "rebounds", side: "over", line: 3.5, actual: 6, result: "hit", model: { sport: "nba", key: "reb", p: 0.554 }, price: 103 },
      { name: "Giannis Antetokounmpo", market: "points", side: "under", line: 28.5, actual: 20, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.68 } },
    ],
  },
  // Nov 4. Model p is the simulator's raw chance after the live injury check, before trust and the market blend.
  // Spread legs: line is the handicap taken, actual is that team's final margin.
  {
    date: "2026-11-04",
    title: "NBA 6-man",
    result: "miss",
    legs: [
      { name: "Tyrese Maxey", market: "points", side: "over", line: 23.5, actual: 19, result: "miss", model: { sport: "nba", key: "pts", p: 0.54 }, price: -117 },
      { name: "Isaiah Hartenstein", market: "points", side: "under", line: 10.5, actual: 3, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.589 }, price: 105 },
      { name: "Donovan Mitchell", market: "assists", side: "over", line: 5.5, actual: 6, result: "hit", model: { sport: "nba", key: "ast", p: 0.507 }, price: 113 },
      { name: "LaMelo Ball", market: "points", side: "under", line: 19.5, actual: 20, result: "miss", model: { sport: "nba", key: "pts-under", p: 0.622 }, price: -111, opposite: -109 },
      { name: "Alperen Sengun", market: "assists", side: "over", line: 5.5, actual: 10, result: "hit", model: { sport: "nba", key: "ast", p: 0.616 } },
      { name: "Luka Doncic", market: "points", side: "over", line: 34.5, actual: 40, result: "hit", model: { sport: "nba", key: "pts", p: 0.553 }, price: -106, opposite: -114 },
    ],
  },
  {
    // Shared legs with the 6-man are graded once, there.
    date: "2026-11-04",
    title: "NBA mega card, 6 games, 15 legs",
    result: "miss",
    legs: [
      { name: "Tyrese Maxey", market: "points", side: "over", line: 23.5, actual: 19, result: "miss" },
      { name: "Cade Cunningham", market: "points", side: "under", line: 24.5, actual: 26, result: "miss", model: { sport: "nba", key: "pts-under", p: 0.558 }, price: -110, opposite: -110 },
      { name: "76ers", market: "spread", side: "over", line: 2.5, actual: 6, result: "hit", price: -114, opposite: -106 },
      { name: "Isaiah Hartenstein", market: "points", side: "under", line: 10.5, actual: 3, result: "hit" },
      { name: "Donovan Mitchell", market: "assists", side: "over", line: 5.5, actual: 6, result: "hit" },
      { name: "Cavaliers", market: "spread", side: "over", line: 2.5, actual: -8, result: "miss", price: -115, opposite: -105 },
      { name: "Rockets", market: "spread", side: "over", line: -8.5, actual: -10, result: "miss", price: -104, opposite: -116 },
      { name: "Alperen Sengun", market: "assists", side: "over", line: 5.5, actual: 10, result: "hit" },
      { name: "LaMelo Ball", market: "points", side: "under", line: 19.5, actual: 20, result: "miss" },
      { name: "Luka Doncic", market: "points", side: "over", line: 34.5, actual: 40, result: "hit" },
      { name: "Lakers at Kings", market: "total points", side: "over", line: 234.5, actual: 219, result: "miss", price: -110, opposite: -110 },
      { name: "Jamal Murray", market: "points", side: "over", line: 23.5, actual: 14, result: "miss", model: { sport: "nba", key: "pts", p: 0.593 }, price: -122 },
      { name: "Nuggets", market: "spread", side: "over", line: -4.5, actual: 19, result: "hit", price: -110, opposite: -110 },
      { name: "Kyshawn George", market: "assists", side: "over", line: 3.5, actual: 7, result: "hit", model: { sport: "nba", key: "ast", p: 0.553 }, price: -133 },
      { name: "Hawks at Wizards", market: "total points", side: "over", line: 232.5, actual: 225, result: "miss", price: -110, opposite: -110 },
    ],
  },
  {
    date: "2026-11-04",
    title: "NBA top 4 (final run)",
    result: "miss",
    legs: [
      { name: "LaMelo Ball", market: "points", side: "under", line: 19.5, actual: 20, result: "miss" },
      { name: "Alperen Sengun", market: "assists", side: "over", line: 5.5, actual: 10, result: "hit" },
      { name: "Jamal Murray", market: "points", side: "over", line: 23.5, actual: 14, result: "miss" },
      { name: "Luka Doncic", market: "points", side: "over", line: 34.5, actual: 40, result: "hit" },
    ],
  },
  {
    date: "2026-11-04",
    title: "NBA final 6-man",
    result: "miss",
    legs: [
      { name: "LaMelo Ball", market: "points", side: "under", line: 19.5, actual: 20, result: "miss" },
      { name: "Alperen Sengun", market: "assists", side: "over", line: 5.5, actual: 10, result: "hit" },
      { name: "Jamal Murray", market: "points", side: "over", line: 23.5, actual: 14, result: "miss" },
      { name: "Luka Doncic", market: "points", side: "over", line: 34.5, actual: 40, result: "hit" },
      { name: "Fred VanVleet", market: "assists", side: "over", line: 5.5, actual: 3, result: "miss", model: { sport: "nba", key: "ast", p: 0.565 }, price: 113 },
      { name: "Tyrese Maxey", market: "points", side: "over", line: 23.5, actual: 19, result: "miss" },
    ],
  },
  {
    date: "2026-11-02",
    title: "MNF + NBA",
    result: "hit",
    legs: [
      { name: "Colston Loveland", market: "receiving yards", side: "over", line: 42.5, actual: 65, result: "hit", model: { sport: "nfl", key: "recyd", p: 0.861 }, price: -114, opposite: -114 },
      { name: "Jaxon Smith-Njigba", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nfl", key: "atd", p: 0.344 } },
      { name: "D'Andre Swift", market: "anytime touchdown", side: "over", line: 0.5, actual: 3, result: "hit", model: { sport: "nfl", key: "atd", p: 0.45 } },
      { name: "Jamal Murray", market: "rebounds", side: "over", line: 3.5, actual: 5, result: "hit", model: { sport: "nba", key: "reb", p: 0.729 } },
      { name: "Scottie Barnes", market: "rebounds", side: "over", line: 5.5, actual: 15, result: "hit", model: { sport: "nba", key: "reb", p: 0.68 } },
      { name: "Luka Doncic", market: "points", side: "over", line: 24.5, actual: 42, result: "hit", model: { sport: "nba", key: "pts", p: 0.837 } },
    ],
  },
  {
    // Loveland, Smith-Njigba and Swift are graded once, on the card above.
    date: "2026-11-02",
    title: "MNF 5-leg, +1293, $10 paid $139.26",
    result: "hit",
    legs: [
      { name: "Caleb Williams", market: "rushing yards", side: "under", line: 22.5, actual: 1, result: "hit" },
      { name: "Colston Loveland", market: "receiving yards", side: "over", line: 42.5, actual: 65, result: "hit" },
      { name: "Jaxon Smith-Njigba", market: "anytime touchdown", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "D'Andre Swift", market: "anytime touchdown", side: "over", line: 0.5, actual: 3, result: "hit" },
      { name: "Bears at Seahawks", market: "total points", side: "over", line: 46.5, actual: 51, result: "hit" },
    ],
  },
  {
    date: "2026-11-02",
    title: "Suns-Warriors + Nuggets",
    result: "miss",
    legs: [
      { name: "De'Anthony Melton", market: "threes", side: "over", line: 0.5, actual: 0, result: "miss", model: { sport: "nba", key: "threes", p: 0.893 } },
      { name: "Brandin Podziemski", market: "rebounds", side: "over", line: 3.5, actual: 3, result: "miss", model: { sport: "nba", key: "reb", p: 0.785 } },
      { name: "Brandin Podziemski", market: "assists", side: "over", line: 2.5, actual: 2, result: "miss", model: { sport: "nba", key: "ast", p: 0.828 } },
      { name: "Dillon Brooks", market: "points", side: "over", line: 11.5, actual: 18, result: "hit", model: { sport: "nba", key: "pts", p: 0.868 } },
      { name: "Devin Booker", market: "assists", side: "over", line: 3.5, actual: 5, result: "hit", model: { sport: "nba", key: "ast", p: 0.805 } },
      { name: "Jamal Murray", market: "rebounds", side: "over", line: 3.5, actual: 5, result: "hit" },
    ],
  },
  {
    date: "2026-11-02",
    title: "Six-game NBA",
    result: "miss",
    legs: [
      { name: "Trae Young", market: "assists", side: "over", line: 8.5, actual: 9, result: "hit" },
      { name: "Alperen Sengun", market: "rebounds", side: "over", line: 8.5, actual: 7, result: "miss", model: { sport: "nba", key: "reb", p: 0.527 } },
      { name: "Shai Gilgeous-Alexander", market: "points", side: "over", line: 24.5, actual: 43, result: "hit", model: { sport: "nba", key: "pts", p: 0.664 } },
      { name: "Cade Cunningham", market: "assists", side: "over", line: 6.5, actual: 7, result: "hit", model: { sport: "nba", key: "ast", p: 0.682 } },
      { name: "Nikola Jokic", market: "assists", side: "over", line: 7.5, actual: 8, result: "hit", model: { sport: "nba", key: "ast", p: 0.69 } },
      { name: "Dejounte Murray", market: "assists", side: "over", line: 4.5, actual: null, result: "void" },
      { name: "Pistons", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Nuggets", market: "moneyline", side: "over", line: 0.5, actual: 0, result: "miss" },
    ],
  },
  {
    date: "2026-11-01",
    title: "SNF + Lakers",
    result: "miss",
    legs: [
      { name: "Makai Lemon", market: "receptions", side: "over", line: 4.5, actual: 6, result: "hit", model: { sport: "nfl", key: "rec", p: 0.917 } },
      { name: "Rachaad White", market: "receiving yards", side: "over", line: 13.5, actual: 5, result: "miss", model: { sport: "nfl", key: "recyd", p: 0.851 } },
      { name: "Chig Okonkwo", market: "receiving yards", side: "over", line: 33.5, actual: 32, result: "miss", model: { sport: "nfl", key: "recyd", p: 0.73 } },
      { name: "Darius Cooper", market: "receiving yards", side: "over", line: 26.5, actual: 19, result: "miss", model: { sport: "nfl", key: "recyd", p: 0.76 } },
      { name: "Jayden Daniels", market: "passing yards", side: "over", line: 200.5, actual: 217, result: "hit", model: { sport: "nfl", key: "pass", p: 0.66 } },
      { name: "Walker Kessler", market: "rebounds", side: "over", line: 7.5, actual: 15, result: "hit", model: { sport: "nba", key: "reb", p: 0.667 } },
    ],
  },
  {
    date: "2026-11-01",
    title: "Colts-Jaguars + Warriors",
    result: "hit",
    legs: [
      { name: "Jaguars", market: "moneyline", side: "over", line: 0.5, actual: 1, result: "hit" },
      { name: "Jonathan Taylor", market: "rushing yards", side: "under", line: 60.5, actual: 23, result: "hit" },
      { name: "Bhayshul Tuten", market: "anytime touchdown", side: "over", line: 0.5, actual: 2, result: "hit", model: { sport: "nfl", key: "atd", p: 0.44 } },
      { name: "Darius Garland", market: "points", side: "over", line: 14.5, actual: 15, result: "hit" },
      { name: "Brandin Podziemski", market: "points", side: "over", line: 14.5, actual: 17, result: "hit" },
      { name: "Kris Dunn", market: "assists", side: "over", line: 2.5, actual: 4, result: "hit" },
    ],
  },
  {
    date: "2026-10-29",
    title: "2 WNBA, 2 NBA, 2 NFL",
    result: "miss",
    legs: [
      { name: "Angel Reese", market: "rebounds", side: "over", line: 9.5, actual: 14, result: "hit" },
      { name: "Valkyries at Dream", market: "total points", side: "under", line: 147.5, actual: 149, result: "miss" },
      { name: "Chuba Hubbard", market: "receiving yards", side: "over", line: 14.5, actual: 38, result: "hit", model: { sport: "nfl", key: "recyd", p: 0.765 } },
      { name: "John Metchie III", market: "receiving yards", side: "over", line: 15.5, actual: 14, result: "miss", model: { sport: "nfl", key: "recyd", p: 0.774 } },
      { name: "James Harden", market: "assists", side: "over", line: 4.5, actual: 4, result: "miss", model: { sport: "nba", key: "ast", p: 0.801 } },
      { name: "Domantas Sabonis", market: "rebounds", side: "over", line: 9.5, actual: 15, result: "hit", model: { sport: "nba", key: "reb", p: 0.748 } },
    ],
  },
  {
    date: "2026-10-28",
    title: "SGP: Heat-Hawks, Magic-Raptors, Warriors-Wolves",
    result: "miss",
    legs: [
      { name: "Bam Adebayo", market: "points", side: "under", line: 18.5, actual: 24, result: "miss", model: { sport: "nba", key: "pts-under", p: 0.671 } },
      { name: "Giannis Antetokounmpo", market: "rebounds", side: "over", line: 7.5, actual: 18, result: "hit", model: { sport: "nba", key: "reb", p: 0.7 } },
      { name: "Wendell Carter Jr.", market: "rebounds", side: "under", line: 8.5, actual: 10, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.62 } },
      { name: "Scottie Barnes", market: "rebounds", side: "over", line: 7.5, actual: 6, result: "miss", model: { sport: "nba", key: "reb", p: 0.512 } },
      { name: "LaMelo Ball", market: "rebounds", side: "under", line: 4.5, actual: 4, result: "hit", model: { sport: "nba", key: "reb-under", p: 0.627 } },
      { name: "Jaden McDaniels", market: "points", side: "under", line: 17.5, actual: 19, result: "miss", model: { sport: "nba", key: "pts-under", p: 0.657 } },
    ],
  },
  {
    // Bam and LaMelo are graded once, on the card above, so they do not count twice in calibration.
    date: "2026-10-28",
    title: "4-leg NBA",
    result: "miss",
    legs: [
      { name: "Bam Adebayo", market: "points", side: "under", line: 18.5, actual: 24, result: "miss" },
      { name: "Darius Garland", market: "assists", side: "under", line: 8.5, actual: 5, result: "hit", model: { sport: "nba", key: "ast-under", p: 0.692 } },
      { name: "LeBron James", market: "points + rebounds + assists", side: "over", line: 30.5, actual: 28, result: "miss", model: { sport: "nba", key: "pra", p: 0.614 } },
      { name: "LaMelo Ball", market: "rebounds", side: "under", line: 4.5, actual: 4, result: "hit" },
    ],
  },
  {
    date: "2026-10-27",
    title: "2 NBA, 4 NHL",
    result: "miss",
    legs: [
      { name: "Jalen Brunson", market: "points", side: "under", line: 26.5, actual: 23, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.688 } },
      { name: "Cade Cunningham", market: "points", side: "under", line: 23.5, actual: 19, result: "hit", model: { sport: "nba", key: "pts-under", p: 0.621 } },
      { name: "David Pastrnak", market: "shots", side: "over", line: 2.5, actual: 1, result: "miss", model: { sport: "nhl", key: "sog25", p: 0.722 } },
      { name: "Kirill Kaprizov", market: "points", side: "over", line: 0.5, actual: 2, result: "hit", model: { sport: "nhl", key: "point", p: 0.759 } },
      { name: "Macklin Celebrini", market: "points", side: "over", line: 0.5, actual: 0, result: "miss", model: { sport: "nhl", key: "point", p: 0.736 } },
      { name: "Matt Boldy", market: "shots", side: "over", line: 2.5, actual: 2, result: "miss", model: { sport: "nhl", key: "sog25", p: 0.766 } },
    ],
  },
  {
    date: "2026-10-26",
    title: "3 NBA, 3 WNBA",
    result: "miss",
    legs: [
      { name: "Jamal Murray", market: "rebounds", side: "over", line: 3.5, actual: 6, result: "hit", model: { sport: "nba", key: "reb", p: 0.75 } },
      { name: "Jamal Murray", market: "points", side: "over", line: 23.5, actual: 19, result: "miss", model: { sport: "nba", key: "pts", p: 0.639 } },
      { name: "Stephen Curry", market: "points", side: "over", line: 24.5, actual: 24, result: "miss", model: { sport: "nba", key: "pts", p: 0.553 } },
      { name: "Rhyne Howard", market: "threes", side: "under", line: 2.5, actual: 3, result: "miss" },
      { name: "Angel Reese", market: "rebounds", side: "over", line: 11.5, actual: 15, result: "hit" },
      { name: "Dream at Valkyries", market: "total points", side: "under", line: 150.5, actual: 119, result: "hit" },
    ],
  },
  {
    date: "2026-10-26",
    title: "2 NFL, 3 NBA, 1 NHL",
    result: "miss",
    legs: [
      { name: "Makai Lemon", market: "receiving yards", side: "over", line: 37.5, actual: 67, result: "hit", model: { sport: "nfl", key: "recyd", p: 0.936 } },
      { name: "Javonte Williams", market: "receiving yards", side: "over", line: 12.5, actual: 0, result: "miss", model: { sport: "nfl", key: "recyd", p: 0.741 } },
      { name: "Paul George", market: "points", side: "over", line: 19.5, actual: 16, result: "miss", model: { sport: "nba", key: "pts", p: 0.611 } },
      { name: "Jarrett Allen", market: "rebounds", side: "over", line: 7.5, actual: 9, result: "hit", model: { sport: "nba", key: "reb", p: 0.569 } },
      { name: "Moussa Diabate", market: "rebounds", side: "under", line: 8.5, actual: 17, result: "miss", model: { sport: "nba", key: "reb-under", p: 0.562 } },
      { name: "Connor McDavid", market: "points", side: "over", line: 1.5, actual: 1, result: "miss", model: { sport: "nhl", key: "point2", p: 0.657 } },
    ],
  },
  {
    date: "2026-10-26",
    title: "6-man, model lines",
    result: "miss",
    legs: [
      { name: "Dameon Pierce", market: "rushing yards", side: "over", line: 18.5, actual: 47, result: "hit", model: { sport: "nfl", key: "rush", p: 0.92 } },
      { name: "Connor McDavid", market: "points", side: "over", line: 0.5, actual: 1, result: "hit", model: { sport: "nhl", key: "point", p: 0.894 } },
      { name: "Auston Matthews", market: "shots", side: "over", line: 1.5, actual: 1, result: "miss", model: { sport: "nhl", key: "sog15", p: 0.876 } },
      { name: "Artemi Panarin", market: "shots", side: "over", line: 1.5, actual: 3, result: "hit", model: { sport: "nhl", key: "sog15", p: 0.811 } },
      { name: "Peyton Watson", market: "rebounds", side: "over", line: 2.5, actual: 8, result: "hit", model: { sport: "nba", key: "reb", p: 0.665 } },
      { name: "Cameron Johnson", market: "rebounds", side: "over", line: 2.5, actual: null, result: "void" },
    ],
  },
  {
    date: "2026-10-25",
    title: "6-man mix",
    result: "miss",
    legs: [
      { name: "Jaxon Smith-Njigba", market: "receiving yards", side: "over", line: 93.5, actual: 150, result: "hit" },
      { name: "Patrick Mahomes", market: "passing yards", side: "over", line: 216.5, actual: 165, result: "miss" },
      { name: "Nathan MacKinnon", market: "points", side: "over", line: 1.5, actual: 1, result: "miss" },
      { name: "LaMelo Ball", market: "points", side: "over", line: 19.5, actual: 15, result: "miss" },
      { name: "Shai Gilgeous-Alexander", market: "rebounds", side: "over", line: 3.5, actual: 6, result: "hit" },
      { name: "Angel Reese", market: "points", side: "over", line: 15.5, actual: 7, result: "miss" },
    ],
  },
  {
    date: "2026-10-20",
    title: "4-leg mix",
    result: "miss",
    legs: [
      { name: "Nathan MacKinnon", market: "shots", side: "over", line: 1.5, actual: 5, result: "hit" },
      { name: "Macklin Celebrini", market: "shots", side: "over", line: 1.5, actual: 6, result: "hit" },
      { name: "Payton Pritchard", market: "assists", side: "over", line: 3.5, actual: 1, result: "miss" },
      { name: "Jaylen Brown", market: "assists", side: "over", line: 3.5, actual: 6, result: "hit" },
    ],
  },
  {
    date: "2026-10-20",
    title: "NBA three",
    result: "miss",
    legs: [
      { name: "Payton Pritchard", market: "assists", side: "over", line: 3.5, actual: 1, result: "miss" },
      { name: "Jaylen Brown", market: "assists", side: "over", line: 3.5, actual: 6, result: "hit" },
      { name: "De'Aaron Fox", market: "points", side: "under", line: 22.5, actual: 14, result: "hit" },
    ],
  },
];

/** Graded legs that carry a model chance, as ledger rows the board calibrates against. */
export function bookLedger(book: BookCard[] = BOOK): LedgerLeg[] {
  const out: LedgerLeg[] = [];
  for (const card of book) {
    card.legs.forEach((leg, i) => {
      if (!leg.model || (leg.result !== "hit" && leg.result !== "miss")) return;
      out.push({
        id: `book:${card.date}:${card.title}:${i}`,
        date: card.date,
        sport: leg.model.sport,
        market: leg.model.key,
        marketLabel: leg.market,
        name: leg.name,
        prop: `${leg.side === "over" ? "Over" : "Under"} ${leg.line} ${leg.market}`,
        p: leg.model.p,
        result: leg.result,
      });
    });
  }
  return out;
}
