"use client";
import { useState } from "react";
import type { FixItItem } from "@/lib/types";
import { markActivity } from "@/lib/factbook";

export default function FixIt({ date, items }: { date: string; items: FixItItem[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(items.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const right = picked.filter((p, i) => p === items[i].answerIndex).length;
  const [copied, setCopied] = useState(false);

  function pick(i: number, o: number) {
    if (picked[i] !== null) return;
    const next = picked.map((p, j) => (j === i ? o : p));
    setPicked(next);
    if (next.every((p) => p !== null)) markActivity(date, "fixit");
  }

  async function share() {
    const text = `I got ${right}/${items.length} on today's CSS Daily Fix-it. Try it: ${window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="stack">
      <div className="progress-sticky">
        <span className="small"><b>{answered}</b> of {items.length} answered · {right} correct</span>
        <div className="meter" aria-hidden="true"><div style={{ width: `${(answered / items.length) * 100}%` }} /></div>
      </div>
      {items.map((it, i) => (
        <div key={i} className="card">
          <span className="chip">{it.kind}</span>
          <p><b>{i + 1}.</b> {it.prompt}</p>
          <div className="stack" style={{ gap: 8 }}>
            {it.options.map((o, j) => {
              const state = picked[i] === null ? "" : j === it.answerIndex ? " right" : picked[i] === j ? " wrong" : "";
              return (
                <button key={j} type="button" className={`opt${state}`} onClick={() => pick(i, j)} disabled={picked[i] !== null}>
                  {o}
                </button>
              );
            })}
          </div>
          {picked[i] !== null && (
            <div className="stack" style={{ gap: 4 }}>
              <p className={picked[i] === it.answerIndex ? "v-valid" : "v-invalid"}><b>{picked[i] === it.answerIndex ? "Correct." : "Not quite."}</b> {it.explanation}</p>
              {it.urdu && <p className="urdu">{it.urdu}</p>}
            </div>
          )}
        </div>
      ))}
      {answered === items.length && (
        <div className="hero">
          <div className="eyebrow">Done for today</div>
          <h2>{right} / {items.length}</h2>
          <div className="row">
            <button className="btn" onClick={share}>{copied ? "Copied. Paste it in WhatsApp" : "Copy my score to share"}</button>
          </div>
        </div>
      )}
    </section>
  );
}
