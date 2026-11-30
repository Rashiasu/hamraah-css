"use client";
// Saved on the student's own device for the pilot. Accounts come later.

export type SavedPoint = { text: string; topic: string; headline: string; source: string; url: string; date: string };

const FB_KEY = "nukta.factbook.v1";
const DONE_KEY = "nukta.done.v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage blocked: the page still works, nothing is saved */
  }
}

export function getFactbook(): SavedPoint[] {
  return read<SavedPoint[]>(FB_KEY, []);
}

export function savePoints(points: SavedPoint[]) {
  const existing = getFactbook();
  const seen = new Set(existing.map((p) => p.text.toLowerCase()));
  const fresh = points.filter((p) => !seen.has(p.text.toLowerCase()));
  write(FB_KEY, [...fresh, ...existing]);
  return fresh.length;
}

export function removePoint(text: string) {
  write(FB_KEY, getFactbook().filter((p) => p.text !== text));
}

/** Record that the student practised on a given date (YYYY-MM-DD). */
export function markDone(date: string) {
  const days = new Set(read<string[]>(DONE_KEY, []));
  days.add(date);
  write(DONE_KEY, [...days].sort());
}

export function getStreak(today: string): number {
  const days = new Set(read<string[]>(DONE_KEY, []));
  let streak = 0;
  const d = new Date(`${today}T00:00:00Z`);
  while (days.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return streak;
}

// Which of today's activities are finished, so the home page can tick them off.
export type Activity = "brief" | "challenge" | "words" | "precis" | "fixit";
const ACT_KEY = "nukta.activities.v1";

export function markActivity(date: string, activity: Activity) {
  const all = read<Record<string, Activity[]>>(ACT_KEY, {});
  const list = new Set(all[date] ?? []);
  list.add(activity);
  // keep only the last 14 days
  const keep = Object.keys({ ...all, [date]: [] }).sort().slice(-14);
  const next: Record<string, Activity[]> = {};
  for (const d of keep) next[d] = d === date ? [...list] : all[d];
  write(ACT_KEY, next);
  markDone(date);
}

export function getActivities(date: string): Activity[] {
  return read<Record<string, Activity[]>>(ACT_KEY, {})[date] ?? [];
}
