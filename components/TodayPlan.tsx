"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getActivities, getStreak, type Activity } from "@/lib/factbook";

type Step = { key: Activity; href: string; title: string; detail: string; mins: number };

export default function TodayPlan({ date, steps }: { date: string; steps: Step[] }) {
  const [done, setDone] = useState<Activity[]>([]);
  const [streak, setStreak] = useState(0);
  useEffect(() => {
    setDone(getActivities(date));
    setStreak(getStreak(date));
  }, [date]);
  const next = steps.find((s) => !done.includes(s.key));
  const count = steps.filter((s) => done.includes(s.key)).length;

  return (
    <section className="stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="eyebrow">Today’s plan · {count} of {steps.length} done</div>
        {streak > 0 && <span className="chip">🔥 {streak}-day streak</span>}
      </div>
      <div className="meter" aria-hidden="true"><div style={{ width: `${(count / steps.length) * 100}%` }} /></div>
      <ol className="plan">
        {steps.map((s, i) => {
          const isDone = done.includes(s.key);
          const isNext = next?.key === s.key;
          return (
            <li key={s.key}>
              <Link href={s.href} className={`step${isDone ? " done" : ""}${isNext ? " next" : ""}`}>
                <span className="num" aria-hidden="true">{isDone ? "✓" : i + 1}</span>
                <span className="txt">
                  <b>{s.title}</b>
                  <span className="muted small">{s.detail} · {s.mins} min</span>
                </span>
                <span className="go" aria-hidden="true">›</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {next ? (
        <Link className="btn block" href={next.href}>{count === 0 ? "Start today’s practice" : `Continue: ${next.title}`}</Link>
      ) : (
        <p className="done-msg">All done for today. Well done! Come back tomorrow for a new set.</p>
      )}
    </section>
  );
}
