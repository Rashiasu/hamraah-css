"use client";
import { useEffect, useMemo, useState } from "react";
import type { VocabItem } from "@/lib/types";
import { markActivity } from "@/lib/factbook";
import { dueWords, getWords, isSaved, LEARNT, removeWord, review, saveWord, type SavedWord } from "@/lib/wordbank";

type Tab = "today" | "review" | "bank";

function seeded(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function buildQuiz(vocab: VocabItem[], date: string) {
  const rnd = seeded(date);
  const order = vocab.map((_, i) => i).sort(() => rnd() - 0.5);
  return order.slice(0, Math.min(5, vocab.length)).map((i) => {
    const others = vocab.map((_, j) => j).filter((j) => j !== i).sort(() => rnd() - 0.5).slice(0, 3);
    const options = [i, ...others].sort(() => rnd() - 0.5);
    return { meaning: vocab[i].meaning, options: options.map((j) => vocab[j].word), answer: options.indexOf(i) };
  });
}

export default function Words({ date, vocab, headlines }: { date: string; vocab: VocabItem[]; headlines: Record<string, string> }) {
  const [tab, setTab] = useState<Tab>(vocab.length ? "today" : "review");
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [bank, setBank] = useState<SavedWord[]>([]);
  const [due, setDue] = useState<SavedWord[]>([]);

  function refresh() {
    setSaved(new Set(vocab.filter((v) => isSaved(v.word)).map((v) => v.word)));
    setBank(getWords());
    setDue(dueWords());
  }
  useEffect(refresh, [vocab]);

  function toggle(v: VocabItem) {
    if (saved.has(v.word)) removeWord(v.word);
    else saveWord(v, date);
    refresh();
  }

  return (
    <section className="stack">
      <div className="seg" role="tablist" aria-label="Words">
        {vocab.length > 0 && (
          <button role="tab" aria-selected={tab === "today"} className={tab === "today" ? "on" : ""} onClick={() => setTab("today")}>Today’s {vocab.length}</button>
        )}
        <button role="tab" aria-selected={tab === "review"} className={tab === "review" ? "on" : ""} onClick={() => setTab("review")}>
          Review{due.length ? ` (${due.length})` : ""}
        </button>
        <button role="tab" aria-selected={tab === "bank"} className={tab === "bank" ? "on" : ""} onClick={() => setTab("bank")}>
          Word bank{bank.length ? ` (${bank.length})` : ""}
        </button>
      </div>

      {tab === "today" && (
        <>
          {vocab.map((v, i) => (
            <article key={v.word} className="card word" id={`w${i + 1}`}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <h2 className="w-head">
                  <span className="muted small">{i + 1}.</span> {v.word} <span className="tag">{v.pos}</span>
                </h2>
              </div>
              <p><b>Meaning:</b> {v.meaning}</p>
              {v.urdu && <p className="urdu">{v.urdu}</p>}
              <p className="small muted"><b>In today’s news</b> ({headlines[v.storyId] ?? "today’s brief"}): {v.inNews}</p>
              <div className="why">
                <b>Use it in:</b> {v.useIn}
                <p className="example">“{v.example}”</p>
              </div>
              {v.collocations.length > 0 && (
                <div className="row" style={{ gap: 6 }}>
                  <span className="small"><b>Goes with:</b></span>
                  {v.collocations.map((c) => <span key={c} className="chip">{c}</span>)}
                </div>
              )}
              {v.confuse && <p className="small v-partly"><b>Careful:</b> {v.confuse}</p>}
              <button type="button" className={`btn ${saved.has(v.word) ? "" : "ghost "}block`} onClick={() => toggle(v)} aria-pressed={saved.has(v.word)}>
                {saved.has(v.word) ? "✓ Saved to word bank" : "Save to word bank"}
              </button>
            </article>
          ))}
          <Quiz date={date} vocab={vocab} />
        </>
      )}

      {tab === "review" && <Review due={due} onDone={refresh} />}

      {tab === "bank" && (
        bank.length === 0 ? (
          <div className="card"><p>No saved words yet. Tap “Save to word bank” on any word you want to keep.</p></div>
        ) : (
          <div className="stack">
            <p className="muted small">{bank.filter((w) => w.stage >= LEARNT).length} learnt · {bank.filter((w) => w.stage < LEARNT).length} still in review</p>
            {bank.map((w) => (
              <div key={w.word} className="card" style={{ gap: 6 }}>
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <b>{w.word} <span className="tag">{w.pos}</span></b>
                  <span className={`pill ${w.stage >= LEARNT ? "v-valid" : "muted"}`}>{w.stage >= LEARNT ? "Learnt" : `Review ${w.stage + 1} of ${LEARNT}`}</span>
                </div>
                <p className="small">{w.meaning}</p>
                <p className="small muted"><b>Use it in:</b> {w.useIn}</p>
                <button type="button" className="linkbtn small" onClick={() => { removeWord(w.word); refresh(); }}>Remove</button>
              </div>
            ))}
          </div>
        )
      )}
    </section>
  );
}

function Quiz({ date, vocab }: { date: string; vocab: VocabItem[] }) {
  const quiz = useMemo(() => buildQuiz(vocab, date), [vocab, date]);
  const [picked, setPicked] = useState<(number | null)[]>(quiz.map(() => null));
  const answered = picked.filter((p) => p !== null).length;
  const right = picked.filter((p, i) => p === quiz[i].answer).length;
  if (quiz.length < 4) return null;

  function pick(i: number, o: number) {
    if (picked[i] !== null) return;
    const next = picked.map((p, j) => (j === i ? o : p));
    setPicked(next);
    if (next.every((p) => p !== null)) markActivity(date, "words");
  }

  return (
    <section className="stack">
      <div className="progress-sticky">
        <span className="small"><b>Quick check:</b> {answered} of {quiz.length} answered · {right} correct</span>
        <div className="meter" aria-hidden="true"><div style={{ width: `${(answered / quiz.length) * 100}%` }} /></div>
      </div>
      {quiz.map((q, i) => (
        <div key={i} className="card">
          <p><b>{i + 1}.</b> Which word means: <i>{q.meaning}</i></p>
          <div className="stack" style={{ gap: 8 }}>
            {q.options.map((o, j) => {
              const state = picked[i] === null ? "" : j === q.answer ? " right" : picked[i] === j ? " wrong" : "";
              return (
                <button key={j} type="button" className={`opt${state}`} onClick={() => pick(i, j)} disabled={picked[i] !== null}>{o}</button>
              );
            })}
          </div>
        </div>
      ))}
      {answered === quiz.length && (
        <p className="done-msg">{right} / {quiz.length}. {right === quiz.length ? "Excellent!" : "Save the words you missed and they will come back for review."}</p>
      )}
    </section>
  );
}

function Review({ due, onDone }: { due: SavedWord[]; onDone: () => void }) {
  const [shown, setShown] = useState(false);
  const w = due[0];
  if (!w) {
    return (
      <div className="card">
        <p><b>Nothing to review right now.</b> Words you save come back here after 1, 3 and 7 days.</p>
      </div>
    );
  }
  function answer(knew: boolean) {
    review(w.word, knew);
    setShown(false);
    onDone();
  }
  return (
    <div className="card flash">
      <span className="muted small">{due.length} to review</span>
      <h2 className="w-head">{w.word} <span className="tag">{w.pos}</span></h2>
      <p className="muted small">Say the meaning and one sentence aloud, then check.</p>
      {shown ? (
        <>
          <p><b>Meaning:</b> {w.meaning}</p>
          {w.urdu && <p className="urdu">{w.urdu}</p>}
          <div className="why"><b>Use it in:</b> {w.useIn}<p className="example">“{w.example}”</p></div>
          <div className="actions">
            <button type="button" className="btn ghost" onClick={() => answer(false)}>Not yet</button>
            <button type="button" className="btn" onClick={() => answer(true)}>I knew it</button>
          </div>
        </>
      ) : (
        <button type="button" className="btn block" onClick={() => setShown(true)}>Show meaning</button>
      )}
    </div>
  );
}
