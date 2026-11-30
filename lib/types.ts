export type ModelPoint = {
  /** The factbook point, written in our own words. */
  point: string;
  /** Short reason this point is worth keeping (shown to students). */
  why: string;
  /** Other ways a student might write the same point (used by the free check). */
  alts?: string[];
  /** The facts that make the point specific: figures, names, dates. */
  keyTerms?: string[];
};

export type BriefItem = {
  id: string;
  headline: string;
  /** Newspaper name, e.g. "Dawn". We link to it; we never copy its text. */
  source: string;
  url: string;
  /** Syllabus area, e.g. "Current Affairs", "Pakistan Affairs", "Essay theme". */
  syllabus: string;
  /** Factbook topic used to group points, e.g. "Water", "Economy". */
  topic: string;
  /** Our own 3 to 5 sentence summary. */
  summary: string;
  whyItMatters: string;
  urduNote?: string;
  /** Approved model factbook points. Only items with these get a challenge. */
  modelPoints: ModelPoint[];
};

export type PrecisDrill = {
  title: string;
  passage: string;
  /** Where the passage comes from. Must be public domain or our own writing. */
  credit: string;
  wordLimit: number;
  keyIdeas: string[];
  modelPrecis: string;
  modelTitle: string;
};

export type FixItItem = {
  kind: "Sentence correction" | "Pair of words" | "Idiom" | "Preposition" | "Article";
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  urdu?: string;
};

export type VocabItem = {
  /** The word or short phrase, e.g. "consensus" or "collective defence". */
  word: string;
  /** Part of speech: "noun", "verb", "adjective", "phrase" ... */
  pos: string;
  /** Plain-English meaning a weak student can follow. */
  meaning: string;
  urdu?: string;
  /** id of the brief item it comes from. */
  storyId: string;
  /** One line, in our own words, showing how it came up in today's news. */
  inNews: string;
  /** Exactly where a CSS student can use it, e.g. "Essay on the economy: conclusion". */
  useIn: string;
  /** A ready, exam-style sentence using the word. */
  example: string;
  /** Natural word partners, e.g. "build consensus". */
  collocations: string[];
  /** Common confusion or mistake to avoid, if any. */
  confuse?: string;
};

export type Day = {
  date: string; // YYYY-MM-DD
  brief: BriefItem[];
  precis: PrecisDrill;
  fixit: FixItItem[];
  /** 10 useful words from the day's stories. Optional for days before 1 Dec 2026. */
  vocab?: VocabItem[];
};

export type Verdict = "valid" | "partly" | "invalid";

export type PointResult = {
  text: string;
  verdict: Verdict;
  reason: string;
  urduHint?: string;
  /** Index into the item's modelPoints that this point matches, or -1. */
  matches: number;
};

export type PointsCheck = {
  results: PointResult[];
  missed: number[];
  score: number; // out of 10
  method: "ai" | "basic";
};

export type PrecisCheck = {
  score: number; // out of 20
  wordCount: number;
  ideasCovered: number[];
  strengths: string[];
  fixes: string[];
  rewriteSentence?: { original: string; suggestion: string };
  urduHint?: string;
  method: "ai" | "basic";
};
