import type { Finale } from "../../lib/finale";
import { FinaleClock } from "./FinaleClock";

export function FinaleHero({ finale, joined, now, seasonPage = false }: {
  finale: Finale; joined: boolean; now: number; seasonPage?: boolean;
}) {
  const complete = finale.state === "complete";
  const tied = complete && finale.champions.length > 1;
  const date = new Intl.DateTimeFormat("en-US", { timeZone: "America/Detroit", weekday: "long",
    month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(finale.revealAt));
  return <header className="finale-hero">
    <div className="finale-sparks" aria-hidden="true">{Array.from({ length: 12 }, (_, i) =>
      <i key={i} style={{ left: (i * 31 % 100) + "%", animationDelay: -(i * 1.3) + "s" }}/>)}</div>
    <div className="finale-copy">
      <p className="finale-kicker">Outlast 51 <span>✦</span> Season finale</p>
      {complete ? <>
        <p className="finale-title">{tied ? "League co-champions" : "League champion"}</p>
        <h1 className="finale-names">{finale.champions.map((name, i) => <span key={i}>{name}</span>)}</h1>
        <p className="finale-victory"><strong>{finale.points}</strong> season points{tied ? " each" :
          finale.margin !== null && <span>Won by {finale.margin} {finale.margin === 1 ? "point" : "points"}</span>}</p>
        <p className="finale-survivor">Sole Survivor <span>✦</span> <strong>{finale.survivor}</strong></p>
      </> : <>
        <h1>Who takes<br/><em>the crown?</em></h1>
        {finale.state === "sign-in" ? <p className="finale-check">The final standings are private to our league.</p> : <>
          <FinaleClock now={now} revealAt={finale.revealAt} checking={finale.state === "checking"}/>
          {finale.state === "countdown" && <p className="finale-time">Reveal begins <time dateTime={finale.revealAt}>{date} ET</time></p>}
        </>}
      </>}
      <div className="finale-actions">
        <a className="button" href={seasonPage ? "#season-standings" : "/season"}>
          {!joined ? "Sign in for standings" : complete ? "Final standings" : "Current standings"} <span aria-hidden="true">→</span>
        </a>
        {joined && <a href={seasonPage ? "#score-history" : "/season#score-history"}>My scorecard</a>}
      </div>
    </div>
  </header>;
}
