import Link from "next/link";
import { notFound } from "next/navigation";
import { getDay, getLatestDay } from "@/lib/content";
import ChallengeForm from "./ChallengeForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Factbook challenge" };

export default async function Challenge({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ date?: string }> }) {
  const { id } = await params;
  const { date } = await searchParams;
  const day = (date && getDay(date)) || getLatestDay();
  const item = day?.brief.find((b) => b.id === id);
  if (!day || !item || item.modelPoints.length === 0) notFound();
  const withChallenge = day.brief.filter((b) => b.modelPoints.length > 0);
  const idx = withChallenge.findIndex((b) => b.id === item.id);
  const nextItem = withChallenge[idx + 1];
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Factbook challenge · story {idx + 1} of {withChallenge.length}</div>
        <h1>{item.headline}</h1>
        <details className="card" open>
          <summary><b>Read the story summary</b></summary>
          <p>{item.summary}</p>
        </details>
        <p className="small muted">
          Source: <a href={item.url} target="_blank" rel="noopener noreferrer">{item.source}</a> · <Link href="/today">Back to today’s brief</Link>
        </p>
      </header>
      <ChallengeForm
        date={day.date}
        item={{ id: item.id, headline: item.headline, source: item.source, url: item.url, topic: item.topic }}
        modelPoints={item.modelPoints}
        nextHref={nextItem ? `/challenge/${nextItem.id}?date=${day.date}` : day.vocab?.length ? "/words" : "/precis"}
        nextLabel={nextItem ? "Next story" : day.vocab?.length ? "Next: 10 words" : "Next: Précis"}
        position={`${idx + 1} of ${withChallenge.length}`}
      />
    </>
  );
}
