"use client";
import { useEffect, useState } from "react";
import { getStreak } from "@/lib/factbook";

export default function Streak({ today }: { today: string }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => setN(getStreak(today)), [today]);
  if (!n) return null;
  return <span className="tag" style={{ borderColor: "currentColor" }}>Streak: {n} day{n === 1 ? "" : "s"}</span>;
}
