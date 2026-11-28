import { formatDate, getLatestDay } from "@/lib/content";
import PrecisForm from "./PrecisForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Précis: Word Budget" };

export default function Precis() {
  const day = getLatestDay();
  if (!day) return <p>Today’s précis is not ready yet.</p>;
  const d = day.precis;
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Précis · Word Budget · {formatDate(day.date)}</div>
        <h1>{d.title}</h1>
        <p className="muted">
          Read the passage, then write a précis of no more than <b>{d.wordLimit} words</b> with a title. Keep the main ideas, drop
          examples and repetition, and use your own words.
        </p>
      </header>
      <div className="passage">{d.passage}</div>
      <p className="small muted">{d.credit}</p>
      <PrecisForm date={day.date} wordLimit={d.wordLimit} keyIdeas={d.keyIdeas} modelPrecis={d.modelPrecis} modelTitle={d.modelTitle} />
    </>
  );
}
