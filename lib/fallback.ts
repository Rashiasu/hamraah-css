// Simple checking used when the AI is not set up or does not answer.
// It compares words with the approved model points, so it is strict but never invents facts.
import type { BriefItem, PointsCheck, PrecisCheck, PrecisDrill } from "./types";
import { countWords, overlap } from "./words";

export function basicPointsCheck(item: BriefItem, points: string[]): PointsCheck {
  const used = new Set<number>();
  const results = points.map((text) => {
    // precision: how much of the student's point is backed by a model point;
    // recall: how much of the model point the student captured.
    let best = -1;
    let bestPrecision = 0;
    let bestRecall = 0;
    item.modelPoints.forEach((mp, i) => {
      const precision = overlap(mp.point, text);
      const recall = overlap(text, mp.point);
      if (precision + recall > bestPrecision + bestRecall) {
        best = i;
        bestPrecision = precision;
        bestRecall = recall;
      }
    });
    if (best >= 0 && bestPrecision >= 0.6 && bestRecall >= 0.4) {
      used.add(best);
      return { text, verdict: "valid" as const, reason: `Matches an approved point: "${item.modelPoints[best].point}"`, matches: best };
    }
    if (best >= 0 && (bestPrecision >= 0.5 || bestRecall >= 0.25)) {
      return {
        text,
        verdict: "partly" as const,
        reason: `On the right track. Make it specific, like this: "${item.modelPoints[best].point}"`,
        urduHint: "بات درست سمت میں ہے، مگر مخصوص حقائق شامل کریں۔",
        matches: best,
      };
    }
    // About today's story but too general (for example, just the headline).
    const story = `${item.headline} ${item.summary}`;
    if (overlap(story, text) >= 0.5) {
      return {
        text,
        verdict: "partly" as const,
        reason: "This is about today's story, but it is too general to use in an essay. Add the exact figure, name or date.",
        urduHint: "یہ آج کی خبر سے متعلق ہے مگر بہت عام ہے۔ درست عدد، نام یا تاریخ شامل کریں۔",
        matches: -1,
      };
    }
    return {
      text,
      verdict: "invalid" as const,
      reason: "This is not in today's story. Factbook points must come from the story you read.",
      urduHint: "یہ نکتہ آج کی خبر سے نہیں لیا گیا۔",
      matches: -1,
    };
  });
  const missed = item.modelPoints.map((_, i) => i).filter((i) => !used.has(i));
  const earned = results.reduce((s, r) => s + (r.verdict === "valid" ? 1 : r.verdict === "partly" ? 0.5 : 0), 0);
  const score = Math.round((Math.min(earned, item.modelPoints.length) / Math.max(item.modelPoints.length, 1)) * 10);
  return { results, missed, score, method: "basic" };
}

export function basicPrecisCheck(drill: PrecisDrill, text: string): PrecisCheck {
  const wordCount = countWords(text);
  const ideasCovered = drill.keyIdeas.map((k, i) => (overlap(text, k) >= 0.3 ? i : -1)).filter((i) => i >= 0);
  const coverage = ideasCovered.length / Math.max(drill.keyIdeas.length, 1);
  const over = wordCount > drill.wordLimit * 1.1;
  const tooShort = wordCount < drill.wordLimit * 0.6;
  let score = Math.round(coverage * 14);
  if (!over && !tooShort) score += 4;
  const copied = overlap(text, drill.passage) > 0.85 && wordCount > 20;
  if (!copied) score += 2;
  const fixes: string[] = [];
  if (over) fixes.push(`You used ${wordCount} words. The limit is ${drill.wordLimit}. Cut examples and repeated ideas first.`);
  if (tooShort) fixes.push("Your précis is too short and probably leaves out main ideas.");
  if (copied) fixes.push("Much of this is copied from the passage. Rewrite in your own words.");
  drill.keyIdeas.forEach((k, i) => {
    if (!ideasCovered.includes(i)) fixes.push(`Missing idea: ${k}`);
  });
  return {
    score: Math.min(score, 20),
    wordCount,
    ideasCovered,
    strengths: ideasCovered.length ? [`You kept ${ideasCovered.length} of ${drill.keyIdeas.length} main ideas.`] : [],
    fixes,
    method: "basic",
  };
}
