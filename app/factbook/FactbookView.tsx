"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getFactbook, removePoint, type SavedPoint } from "@/lib/factbook";

export default function FactbookView() {
  const [points, setPoints] = useState<SavedPoint[] | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => setPoints(getFactbook()), []);

  const groups = useMemo(() => {
    const map = new Map<string, SavedPoint[]>();
    for (const p of points ?? []) {
      if (q && !`${p.text} ${p.topic}`.toLowerCase().includes(q.toLowerCase())) continue;
      map.set(p.topic, [...(map.get(p.topic) ?? []), p]);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [points, q]);

  if (points === null) return null;
  if (points.length === 0) {
    return (
      <div className="card">
        <h2>Your factbook is empty</h2>
        <p className="muted">Take today’s factbook challenge and save the points to start building it.</p>
        <Link className="btn" href="/today" style={{ width: "max-content" }}>Go to today’s brief</Link>
      </div>
    );
  }
  return (
    <section className="stack">
      <label htmlFor="fb-search" className="small muted">Search your factbook</label>
      <input id="fb-search" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. water, IMF, climate" />
      <p className="small muted">{points.length} points saved on this device.</p>
      {groups.map(([topic, list]) => (
        <div key={topic} className="card">
          <h2>{topic}</h2>
          {list.map((p) => (
            <div key={p.text} className="result valid">
              <p>{p.text}</p>
              <p className="small muted">
                {p.headline} · <a href={p.url} target="_blank" rel="noopener noreferrer">{p.source}</a>, {p.date} ·{" "}
                <button
                  type="button"
                  className="small"
                  style={{ background: "none", border: 0, color: "var(--bad)", cursor: "pointer", padding: 0, font: "inherit" }}
                  onClick={() => { removePoint(p.text); setPoints(getFactbook()); }}
                >
                  Remove
                </button>
              </p>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
