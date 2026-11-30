import { formatDate, getLatestDay } from "@/lib/content";
import FixIt from "./FixIt";
import NextStep from "@/components/NextStep";

export const dynamic = "force-dynamic";
export const metadata = { title: "Daily Fix-it", description: "5 quick CSS English questions a day on common mistakes, pairs of words, idioms and prepositions.", alternates: { canonical: "/fixit" } };

export default function FixItPage() {
  const day = getLatestDay();
  if (!day) return <p>Today’s Fix-it is not ready yet.</p>;
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Daily Fix-it · {formatDate(day.date)}</div>
        <h1>5 quick grammar questions</h1>
        <p className="muted">Sentence correction, pairs of words and idioms come up in every Précis &amp; Composition paper. Pick an answer to see why.</p>
      </header>
      <FixIt date={day.date} items={day.fixit} />
      <NextStep after="/fixit" />
    </>
  );
}
