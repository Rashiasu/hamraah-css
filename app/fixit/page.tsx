import { formatDate, getLatestDay } from "@/lib/content";
import FixIt from "./FixIt";

export const dynamic = "force-dynamic";
export const metadata = { title: "Daily Fix-it" };

export default function FixItPage() {
  const day = getLatestDay();
  if (!day) return <p>Today’s Fix-it is not ready yet.</p>;
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Daily Fix-it · {formatDate(day.date)}</div>
        <h1>Five minutes of the marks most students throw away</h1>
        <p className="muted">Sentence correction, pairs of words and idioms come up in every Précis &amp; Composition paper. Pick an answer to see why.</p>
      </header>
      <FixIt date={day.date} items={day.fixit} />
    </>
  );
}
