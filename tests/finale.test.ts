import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FinaleHero } from "../app/components/FinaleHero";
import { finaleView } from "../lib/finale";
import { buildSeasonDashboard } from "../lib/season-dashboard";
import { episode, input, result } from "./fixtures/season";

const schedule = { lock_at: "2026-12-17T00:00:00Z", reveal_at: "2026-12-21T11:30:00Z", results_published: true };
const now = Date.parse(schedule.reveal_at);
function season() {
  const args = input();
  args.now = new Date(now);
  args.episodes = Array.from({ length: 13 }, (_, index) => episode(index + 1, {
    lock_at: schedule.lock_at, reveal_at: schedule.reveal_at, individual_game_started: index === 1,
  }));
  args.results = [...args.results.slice(0, 3), ...Array.from({ length: 9 }, (_, i) => result(i + 4)),
    result(13, { finale_winner: "winner", finalists: ["finalist", "other"] })];
  return args;
}

test("an early publication, missing results or a guest cannot expose a champion", () => {
  const data = buildSeasonDashboard(season());
  assert.equal(finaleView(schedule, Date.parse(schedule.lock_at) - 1, data), null);
  assert.deepEqual(finaleView(schedule, now - 1, data), { state: "countdown", revealAt: schedule.reveal_at });
  assert.deepEqual(finaleView(schedule, now, null), { state: "sign-in", revealAt: schedule.reveal_at });
  assert.equal(finaleView({ ...schedule, results_published: false }, now, data)?.state, "checking");
  const args = season();
  assert.equal(buildSeasonDashboard({ ...args, now: new Date(now - 1) }).finale, null);
  args.results[12].finalists = ["winner", "other"];
  assert.equal(finaleView(schedule, now, buildSeasonDashboard(args))?.state, "checking");
  args.episodes.pop();
  assert.equal(finaleView(schedule, now, buildSeasonDashboard(args))?.state, "checking");
});

test("wait for all bonus points, then name the overall champion, not the episode leader", () => {
  const args = season();
  const pending = buildSeasonDashboard(args);
  assert.equal(finaleView(schedule, now, pending, ["bonus"])?.state, "checking");
  const scored = buildSeasonDashboard({ ...args, popupQuestions: [{
    id: "bonus", question: "Bonus", details: "", credit_name: "", points: 5,
    opens_at: "2026-10-01", closes_at: "2026-11-01", status: "resolved", correct_answer: "Yes",
    resolution_episode_id: 13, reveal_at: schedule.reveal_at,
  }], popupVotes: [{ question_id: "bonus", user_id: "b", answer: "Yes", voted_at: "2026-10-05" }] });
  assert.equal(finaleView(schedule, now, scored, ["bonus", "pending"])?.state, "checking");
  const finale = finaleView(schedule, now, scored, ["bonus"])!;
  assert.deepEqual(finale, { state: "complete", revealAt: schedule.reveal_at, champions: ["Camp Bravo (Blair)"],
    points: 25, margin: 3.5, survivor: "winner" });
  const html = renderToStaticMarkup(createElement(FinaleHero, { finale, joined: true, now }));
  assert.match(html, /League champion/);
  assert.match(html, /Won by 3.5 points/);
  assert.doesNotMatch(html, /Camp Alpha|finalist/);
});

test("every first place tie shares the title, even beyond the top three preview", () => {
  const args = season();
  args.profiles = Array.from({ length: 4 }, (_, index) => ({ ...args.profiles[0], id: String(index), team_name: "Camp " + index }));
  args.viewerId = "0";
  args.picks = [];
  const finale = finaleView(schedule, now, buildSeasonDashboard(args))!;
  assert.ok(finale.state === "complete");
  assert.equal(finale.champions.length, 4);
  assert.equal(finale.margin, null);
  const html = renderToStaticMarkup(createElement(FinaleHero, { finale, joined: true, now }));
  assert.match(html, /League co-champions/);
  assert.match(html, /Camp 3/);
  assert.doesNotMatch(html, /Won by/);
});
