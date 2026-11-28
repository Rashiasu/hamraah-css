"use client";
import { useState } from "react";
import Link from "next/link";
import type { ModelPoint, PointsCheck } from "@/lib/types";
import { markActivity, savePoints } from "@/lib/factbook";

const LABEL = { valid: "Valid", partly: "Partly valid", invalid: "Not factbook material" } as const;

type Props = {
  date: string;
  item: { id: string; headline: string; source: string; url: string; topic: string };
  modelPoints: ModelPoint[];
  nextHref: string;
  nextLabel: string;
  position: string;
};

export default function ChallengeForm({ date, item, modelPoints, nextHref, nextLabel }: Props) {
  const [points, setPoints] = useState<string[]>(["", "", ""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PointsCheck | null>(null);
  const [saved, setSaved] = useState<number | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/check-points", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, itemId: item.id, points: points.filter((p) => p.trim()) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checking failed. Try again.");
      setResult(data as PointsCheck);
      markActivity(date, "challenge");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checking failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function saveToFactbook() {
    if (!result) return;
    const keep = [
      ...result.results.filter((r) => r.verdict === "valid").map((r) => r.text),
      ...result.missed.map((i) => modelPoints[i].point),
    ];
    const n = savePoints(keep.map((text) => ({ text, topic: item.topic, headline: item.headline, source: item.source, url: item.url, date })));
    setSaved(n);
  }

  if (result) {
    return (
      <section className="stack">
        <div className="card">
          <div className="row" style={{ justifyContent: "space-between" }}>
            <h2>Your result</h2>
            <span className="score">{result.score}/10</span>
          </div>
          {result.results.map((r, i) => (
            <div key={i} className={`result ${r.verdict}`}>
              <span className={`pill v-${r.verdict}`}>{LABEL[r.verdict]}</span>
              <p>{r.text}</p>
              <p className="small muted">{r.reason}</p>
              {r.urduHint && <p className="urdu">{r.urduHint}</p>}
            </div>
          ))}
        </div>
        {result.missed.length > 0 && (
          <div className="missed stack">
            <h3>Points you missed</h3>
            {result.missed.map((i) => (
              <div key={i}>
                <p>{modelPoints[i].point}</p>
                <p className="small muted">{modelPoints[i].why}</p>
              </div>
            ))}
          </div>
        )}
        <div className="actions">
          <button className="btn block" onClick={saveToFactbook} disabled={saved !== null}>
            {saved === null ? "Save points to my factbook" : `✓ Saved ${saved} new point${saved === 1 ? "" : "s"}`}
          </button>
          <button className="btn ghost block" onClick={() => { setResult(null); setSaved(null); window.scrollTo({ top: 0 }); }}>Rewrite and check again</button>
          <Link href={nextHref} className="btn ghost block">{nextLabel} ›</Link>
        </div>
        {result.method === "basic" && (
          <p className="small muted">Checked with our basic word-matching check. Full AI feedback will be switched on soon.</p>
        )}
      </section>
    );
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Write your factbook points</h2>
      <p className="small muted">
        Write 2 to 5 points you would keep for essays. A good point has a <mark>specific fact, number or name</mark> and is in your own words.
      </p>
      {points.map((p, i) => (
        <div key={i} className="stack" style={{ gap: 4 }}>
          <label htmlFor={`pt-${i}`} className="small muted">Point {i + 1}</label>
          <textarea
            id={`pt-${i}`}
            rows={2}
            style={{ minHeight: 60 }}
            maxLength={400}
            placeholder={i === 0 ? "A fact with a number, name or date…" : ""}
            value={p}
            onChange={(e) => setPoints(points.map((x, j) => (j === i ? e.target.value : x)))}
          />
        </div>
      ))}
      <div className="actions">
        {points.length < 5 && (
          <button type="button" className="btn ghost block" onClick={() => setPoints([...points, ""])}>+ Add another point</button>
        )}
        <button className="btn block" disabled={busy || points.every((p) => !p.trim())}>{busy ? "Checking…" : "Check my points"}</button>
      </div>
      {error && <p className="v-invalid small" role="alert">{error}</p>}
    </form>
  );
}
