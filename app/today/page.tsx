import Link from "next/link";
import { formatDate, getLatestDay } from "@/lib/content";
import MarkVisited from "@/components/MarkVisited";
import NextStep from "@/components/NextStep";

export const dynamic = "force-dynamic";
export const metadata = { title: "Today’s brief", description: "4 news stories picked for the CSS exam today, summarised in simple English with key points for your factbook.", alternates: { canonical: "/today" } };

export default function Today() {
  const day = getLatestDay();
  if (!day) return <p>Today’s brief is not ready yet. Check back after 7 AM.</p>;
  return (
    <>
      <MarkVisited date={day.date} activity="brief" />
      <header className="stack">
        <div className="eyebrow">Daily brief · {formatDate(day.date)}</div>
        <h1>Today’s news for CSS</h1>
        <p className="muted">{day.brief.length} stories, already filtered for the syllabus. Read one, then tap <b>Take the challenge</b> to write your own factbook points.</p>
        <nav className="jump" aria-label="Stories">
          {day.brief.map((item, i) => (
            <a key={item.id} href={`#${item.id}`}><span>{i + 1}</span>{item.topic}</a>
          ))}
        </nav>
      </header>
      {day.brief.map((item, i) => (
        <article key={item.id} className="card story" id={item.id}>
          <div className="row">
            <span className="chip num-chip">{i + 1} / {day.brief.length}</span>
            <span className="chip">{item.syllabus}</span>
            <span className="chip">{item.topic}</span>
          </div>
          <h2>{item.headline}</h2>
          <p>{item.summary}</p>
          <div className="why"><b>Why it matters for CSS</b><p>{item.whyItMatters}</p></div>
          {item.urduNote && <p className="urdu">{item.urduNote}</p>}
          <div className="actions">
            {item.modelPoints.length > 0 && (
              <Link className="btn block" href={`/challenge/${item.id}?date=${day.date}`}>Take the challenge</Link>
            )}
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="small src">Full story in {item.source} ↗</a>
          </div>
        </article>
      ))}
      <NextStep after="/today" />
    </>
  );
}
