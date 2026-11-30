import { formatDate, getLatestDay } from "@/lib/content";
import PrecisForm from "./PrecisForm";
import NextStep from "@/components/NextStep";

export const dynamic = "force-dynamic";
export const metadata = { title: "Précis: Word Budget", description: "Daily CSS précis practice with a live word counter and instant marking on main ideas, length and title.", alternates: { canonical: "/precis" } };

export default function Precis() {
  const day = getLatestDay();
  if (!day) return <p>Today’s précis is not ready yet.</p>;
  const d = day.precis;
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Précis · Word Budget · {formatDate(day.date)}</div>
        <h1>{d.title}</h1>
        <ol className="tips">
          <li>Read the passage once for the main idea.</li>
          <li>Write a précis of <b>{d.wordLimit} words or fewer</b>, plus a title.</li>
          <li>Keep main ideas. Drop examples and repetition. Use your own words.</li>
        </ol>
      </header>
      <details className="passage-box" open>
        <summary>Passage · {d.passage.split(/\s+/).length} words <span className="muted small">(tap to hide or show)</span></summary>
        <div className="passage">{d.passage}</div>
        <p className="small muted">{d.credit}</p>
      </details>
      <PrecisForm date={day.date} wordLimit={d.wordLimit} keyIdeas={d.keyIdeas} modelPrecis={d.modelPrecis} modelTitle={d.modelTitle} />
      <NextStep after="/precis" />
    </>
  );
}
