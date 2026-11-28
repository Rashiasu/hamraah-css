// Simple checking used when the AI is not set up or does not answer.
// It compares words with the approved model points, so it is strict but never invents facts.
import type { BriefItem, PointsCheck, PrecisCheck, PrecisDrill } from "./types";
import { countWords, hasTerm, overlap } from "./words";

export function basicPointsCheck(item: BriefItem, points: string[]): PointsCheck {
  const used = new Set<number>();
  const results = points.map((text) => {
    // For each model point, compare against the point and its other phrasings.
    // precision: how much of the student's point is backed by the model point;
    // recall: how much of the model point the student captured;
    // terms: share of the key facts (figures, names) the student included.
    let best = -1;
    let bestP = 0;
    let bestR = 0;
    let bestT = 0;
    let bestScore = 0;
    item.modelPoints.forEach((mp, i) => {
      let p = 0;
      let r = 0;
      for (const v of [mp.point, ...(mp.alts ?? [])]) {
        const vp = overlap(v, text);
        const vr = overlap(text, v);
        if (vp + vr > p + r) {
          p = vp;
          r = vr;
        }
      }
      const terms = mp.keyTerms ?? [];
      const t = terms.length ? terms.filter((k) => hasTerm(text, k)).length / terms.length : 0;
      const score = p + r + t;
      if (score > bestScore) {
        best = i;
        bestP = p;
        bestR = r;
        bestT = t;
        bestScore = score;
      }
    });
    const mp = best >= 0 ? item.modelPoints[best] : undefined;
    const hasTerms = (mp?.keyTerms?.length ?? 0) > 0;
    const strong =
      mp &&
      ((bestP >= 0.6 && bestR >= 0.4 && (!hasTerms || bestT > 0)) || (hasTerms && bestT >= 0.5 && bestP >= 0.4));
    if (mp && strong && used.has(best)) {
      return {
        text,
        verdict: "partly" as const,
        reason: `You already made this point: "${mp.point}" Add a different fact from the story.`,
        urduHint: "یہ نکتہ آپ پہلے لکھ چکے ہیں۔ خبر سے کوئی نیا حقیقت شامل کریں۔",
        matches: best,
      };
    }
    if (mp && strong) {
      used.add(best);
      return { text, verdict: "valid" as const, reason: `Matches an approved point: "${mp.point}"`, matches: best };
    }
    if (mp && (bestP >= 0.5 || bestR >= 0.25 || bestT > 0)) {
      const missing = (mp.keyTerms ?? []).filter((k) => !hasTerm(text, k));
      const add = missing.length ? ` Add the key facts: ${missing.join(", ")}.` : "";
      return {
        text,
        verdict: "partly" as const,
        reason: `On the right track.${add} A complete point looks like this: "${mp.point}"`,
        urduHint: "بات درست سمت میں ہے، مگر مخصوص حقائق (عدد، نام، تاریخ) شامل کریں۔",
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
