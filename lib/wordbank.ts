"use client";
// The student's saved words, kept on their own device for the pilot.
// Each word comes back for review 1, 3 and 7 days after saving, then counts as learnt.

import type { VocabItem } from "./types";

export type SavedWord = {
  word: string;
  pos: string;
  meaning: string;
  urdu?: string;
  useIn: string;
  example: string;
  collocations: string[];
  date: string;
  /** 0 = new, 1..3 = reviews passed. 3 means learnt. */
  stage: number;
  /** Next review date, YYYY-MM-DD. */
  due: string;
};

const KEY = "nukta.words.v1";
const GAPS = [1, 3, 7];
export const LEARNT = GAPS.length;

function read(): SavedWord[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedWord[]) : [];
  } catch {
    return [];
  }
}
function write(list: SavedWord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage blocked: nothing is saved */
  }
}

export function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDays(date: string, n: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function getWords(): SavedWord[] {
  return read();
}

export function isSaved(word: string): boolean {
  return read().some((w) => w.word.toLowerCase() === word.toLowerCase());
}

export function saveWord(v: VocabItem, date: string) {
  if (isSaved(v.word)) return;
  const today = todayLocal();
  const { word, pos, meaning, urdu, useIn, example, collocations } = v;
  write([{ word, pos, meaning, urdu, useIn, example, collocations, date, stage: 0, due: addDays(today, GAPS[0]) }, ...read()]);
}

export function removeWord(word: string) {
  write(read().filter((w) => w.word.toLowerCase() !== word.toLowerCase()));
}

export function dueWords(): SavedWord[] {
  const today = todayLocal();
  return read().filter((w) => w.stage < LEARNT && w.due <= today);
}

/** Record a review: knew it moves to the next gap; not yet brings it back tomorrow. */
export function review(word: string, knew: boolean) {
  const today = todayLocal();
  write(
    read().map((w) => {
      if (w.word.toLowerCase() !== word.toLowerCase()) return w;
      if (!knew) return { ...w, due: addDays(today, 1) };
      const stage = w.stage + 1;
      return { ...w, stage, due: stage < LEARNT ? addDays(today, GAPS[stage]) : w.due };
    }),
  );
}
