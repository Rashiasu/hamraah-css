"use client";
import { useEffect } from "react";
import { markActivity, type Activity } from "@/lib/factbook";

/** Marks an activity done once the student has opened its page. */
export default function MarkVisited({ date, activity }: { date: string; activity: Activity }) {
  useEffect(() => markActivity(date, activity), [date, activity]);
  return null;
}
