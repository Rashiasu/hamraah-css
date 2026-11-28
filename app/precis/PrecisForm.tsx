"use client";
import { useState } from "react";
import type { PrecisCheck } from "@/lib/types";
import { countWords } from "@/lib/words";
import { markActivity } from "@/lib/factbook";

type Props = { date: string; wordLimit: number; keyIdeas: string[]; modelPrecis: string; modelTitle: string };

export default function PrecisForm({ date, wordLimit, keyIdeas, modelPrecis, modelTitle }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PrecisCheck | null>(null);
  const words = countWords(text);
  const pct = Math.min((words / wordLimit) * 100, 100);
  const over = words > wordLimit;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/check-precis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, text: title ? `Title: ${title}\n\n${text}` : text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checking failed. Try again.");
      setResult(data as PrecisCheck);
      markActivity(date, "precis");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checking failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className="card" onSubmit={submit}>
        <label htmlFor="p-title" className="small muted">Title</label>
        <input id="p-title" type="text" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
        <label htmlFor="p-text" className="small muted">Your précis</label>
        <textarea id="p-text" rows={8} value={text} onChange={(e) => setText(e.target.value)} placeholder="Start writing your précis here…" />
        <div className="counter-bar">
          <div className="counter-top">
            <span className={`small ${over ? "v-invalid" : ""}`} aria-live="polite">
              <b>{words}</b> / {wordLimit} words{over ? ` · ${words - wordLimit} over` : ""}
            </span>
            <button className="btn" disabled={busy || words < 10}>{busy ? "Marking…" : result ? "Mark rewrite" : "Mark my précis"}</button>
          </div>
          <div className={`meter${over ? " over" : ""}`} aria-hidden="true"><div style={{ width: `${pct}%` }} /></div>
        </div>
        {error && <p className="v-invalid small" role="alert">{error}</p>}
      </form>

      {result && (
        <section className="stack">
          <div className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <h2>Your mark</h2>
              <span className="score">{result.score}/20</span>
            </div>
            <p className="small muted">Main ideas kept: {result.ideasCovered.length} of {keyIdeas.length} · {result.wordCount} words</p>
            {result.strengths.length > 0 && (
              <div className="stack" style={{ gap: 4 }}>
                <h3>What worked</h3>
                <ul>{result.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
            )}
            {result.fixes.length > 0 && (
              <div className="stack" style={{ gap: 4 }}>
                <h3>Fix these</h3>
                <ul>{result.fixes.map((s, i) => <li key={i}>{s}</li>)}</ul>
              </div>
            )}
            {result.rewriteSentence && (
              <div className="missed stack" style={{ gap: 4 }}>
                <h3>Rewrite this sentence</h3>
                <p><s>{result.rewriteSentence.original}</s></p>
                <p><mark>{result.rewriteSentence.suggestion}</mark></p>
                <p className="small muted">Edit it in your précis above and mark it again. You learn the most from the rewrite.</p>
              </div>
            )}
            {result.urduHint && <p className="urdu">{result.urduHint}</p>}
          </div>
          <details className="card">
            <summary><b>See the model précis</b></summary>
            <p><b>{modelTitle}</b></p>
            <p>{modelPrecis}</p>
            <p className="small muted">Main ideas: {keyIdeas.join(" · ")}</p>
          </details>
          {result.method === "basic" && (
            <p className="small muted">Marked with our basic check (word limit and main ideas). Full AI feedback will be switched on soon.</p>
          )}
        </section>
      )}
    </>
  );
}
