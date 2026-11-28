import Link from "next/link";
import { formatDate, getLatestDay } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata = { title: "Today’s brief" };

export default function Today() {
  const day = getLatestDay();
  if (!day) return <p>Today’s brief is not ready yet. Check back after 7 AM.</p>;
  return (
    <>
      <header className="stack">
        <div className="eyebrow">Daily brief · {formatDate(day.date)}</div>
        <h1>What a CSS aspirant needs from today’s papers</h1>
        <p className="muted">Read each summary, then take the challenge: write the points you would put in your factbook, and we will check them.</p>
      </header>
      {day.brief.map((item) => (
        <article key={item.id} className="card" id={item.id}>
          <div className="row">
            <span className="tag">{item.syllabus}</span>
            <span className="tag">{item.topic}</span>
          </div>
          <h2>{item.headline}</h2>
          <p>{item.summary}</p>
          <p><mark>Why it matters for CSS:</mark> {item.whyItMatters}</p>
          {item.urduNote && <p className="urdu">{item.urduNote}</p>}
          <div className="row">
            {item.modelPoints.length > 0 && (
              <Link className="btn" href={`/challenge/${item.id}?date=${day.date}`}>Take the factbook challenge</Link>
            )}
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="small">Read the full story in {item.source}</a>
          </div>
        </article>
      ))}
    </>
  );
}
