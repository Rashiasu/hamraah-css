export function countWords(text: string): number {
  const m = text.trim().match(/[A-Za-z0-9'’-]+/g);
  return m ? m.length : 0;
}

const STOP = new Set(
  "a an the of to in on for and or but is are was were be been by with as at from that this these those it its into than then their there which who whom has have had not no can will would should could may might also more most such very".split(" "),
);

export function keywords(text: string): Set<string> {
  return new Set(
    (text.toLowerCase().match(/[a-z0-9%]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w)),
  );
}

/** Share of b's keywords that appear in a (0 to 1). */
export function overlap(a: string, b: string): number {
  const ka = keywords(a);
  const kb = keywords(b);
  if (kb.size === 0) return 0;
  let hit = 0;
  for (const w of kb) if (ka.has(w)) hit++;
  return hit / kb.size;
}
