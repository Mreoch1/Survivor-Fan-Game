import { loadFinale } from "../../db/finale";
import { FinaleHero } from "../components/FinaleHero";
import "../finale.css";
import type { Metadata } from "next";
import { AppShell } from "../components/AppShell";
import { requireChatGPTUser } from "../chatgpt-auth";
import { loadSeasonDashboard } from "../../db/season";
import { SeasonView } from "./season-view";
import "./season.css";

export const metadata: Metadata = { title: "My Season" };
export const dynamic = "force-dynamic";

export default async function SeasonPage() {
  const user = await requireChatGPTUser("/season");
  const data = await loadSeasonDashboard(user.userId);
  const now = data?.loadedAt ?? 0;
  const finale = data && await loadFinale(data, now);
  return <AppShell><main className="wrap interior-page season-page">
    {finale ? <FinaleHero finale={finale} joined now={now} seasonPage/> : <header className="page-hero season-hero"><p className="eyebrow">League scores</p><h1>Leaderboard &amp; My Season</h1><p>Open a player to see how their points add up, or jump to your own picks and score history.</p><a href="/play" className="button button-primary">Make this week’s picks →</a></header>}
    {data ? <SeasonView data={data}/> : <div className="season-empty"><h2>Join the tribe to start your season.</h2><p>Use Mike’s invite code to join the league. Your scorecard will be waiting here.</p><a href="/play" className="button button-primary">Join the league →</a></div>}</main></AppShell>;
}
