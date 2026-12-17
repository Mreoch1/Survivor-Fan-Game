import type { SeasonDashboard } from "./season-dashboard";

export const FINALE_EPISODE = 13;

export type Finale = {
  revealAt: string;
  state: "countdown" | "checking" | "sign-in";
} | {
  state: "complete";
  revealAt: string;
  champions: string[];
  points: number;
  survivor: string;
  margin: number | null;
};

type Schedule = { lock_at: string; reveal_at: string; results_published: boolean };

export function finaleView(schedule: Schedule | null, now: number, season: SeasonDashboard | null, questionIds: string[] = []): Finale | null {
  if (!schedule || !(Date.parse(schedule.lock_at) <= now)) return null;
  const revealAt = schedule.reveal_at;
  if (!(Date.parse(revealAt) <= now)) return { state: "countdown", revealAt };
  if (!season) return { state: "sign-in", revealAt };
  const finale = season.finale;
  if (!schedule.results_published || !finale || !season.overall.length ||
    questionIds.some(id => !finale.scoredQuestions.includes(id))) return { state: "checking", revealAt };

  const champions = season.overall.filter(row => row.rank === 1).map(row => row.name);
  const points = season.overall[0].points;
  const runnerUp = season.overall.find(row => row.rank > 1);
  return { state: "complete", revealAt, champions, points, survivor: finale.survivor,
    margin: champions.length === 1 && runnerUp ? points - runnerUp.points : null };
}
