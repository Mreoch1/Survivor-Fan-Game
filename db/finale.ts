import { createAdminClient } from "../lib/supabase/admin";
import { FINALE_EPISODE, finaleView } from "../lib/finale";
import type { SeasonDashboard } from "../lib/season-dashboard";
import { readAllRows } from "../lib/read-all-rows";

export async function loadFinale(season: SeasonDashboard | null, now: number) {
  const db = createAdminClient();
  const { data, error } = await db.from("episodes").select("lock_at,reveal_at,results_published")
    .eq("season", 51).eq("id", FINALE_EPISODE).maybeSingle();
  if (error) throw error;
  // Compare the exact score snapshot with every season question, including closed,
  // unresolved votes. Never crown the provisional leader while points are pending.
  const questions = season?.finale ? await readAllRows<{ id: string }>((from, to) =>
    db.from("popup_questions").select("id").order("id").range(from, to)) : [];
  return finaleView(data, now, season, questions.map(q => q.id));
}
