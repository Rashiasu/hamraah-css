export function countWords(text: string): number {
  const m = text.trim().match(/[A-Za-z0-9'’-]+/g);
  return m ? m.length : 0;
}

const STOP = new Set(
  "a an the of to in on for and or but is are was were be been by with as at from that this these those it its into than then their there which who whom has have had not no can will would should could may might also more most such very about over under now new".split(" "),
);

// Words students often use for the same idea. Each maps to one shared form,
// so "govt hikes wheat cap" can match "government raises wheat ceiling".
const SAME: Record<string, string> = {};
function group(canon: string, words: string) {
  for (const w of words.split(" ")) SAME[w] = canon;
}
group("government", "govt gov govts government governments federal centre center");
group("increase", "raise raised raises raising increase increased increases increasing hike hiked hikes rise rises rose risen rising up boost boosted grow grew grown growing jump jumped climb climbed climbs climbing surge surged soar soared higher doubled double");
group("decrease", "cut cuts reduce reduced reduces reducing lower lowered decrease decreased decreases fall fell fallen falling drop dropped drops decline declined declining slash slashed down");
group("limit", "limit limits ceiling ceilings cap caps capped quota");
group("percent", "percent per cent pc %");
group("billion", "billion billions bn");
group("million", "million millions mn mln");
group("tonne", "tonne tonnes ton tons mt");
group("debt", "debt debts loan loans borrowing borrowings borrowed liabilities");
group("pakistan", "pakistan pak pakistani");
group("price", "price prices cost costs rate rates");
group("fail", "fail failed fails failure collapse collapsed collapses");
group("province", "province provinces provincial");
group("import", "import imports imported importing");
group("climate", "climate cop cop31 environmental");
group("audit", "audit audits auditing auditor auditors");
group("independent", "independent independence autonomy autonomous");
group("fossil", "fossil coal oil gas");

function stem(w: string): string {
  if (/^\d/.test(w)) return w;
  if (w.length > 5 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  if (w.length > 4 && w.endsWith("es")) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

/** Normal form of a word, so close spellings and synonyms count as the same. */
export function norm(w: string): string {
  return SAME[w] ?? stem(w);
}

function tokens(text: string): string[] {
  const t = text
    .toLowerCase()
    .replace(/(\d),(?=\d{3}\b)/g, "$1") // 950,000 -> 950000
    .replace(/(\d)(bn|mn|m|k)\b/g, "$1 $2") // 2.5m -> 2.5 m
    .replace(/(\d)%/g, "$1 percent");
  return t.match(/\d+(?:\.\d+)?|[a-z]+|%/g) ?? [];
}

export function keywords(text: string): Set<string> {
  const out = new Set<string>();
  for (const raw of tokens(text)) {
    const w = raw === "m" ? "mn" : raw;
    if (/^\d/.test(w)) {
      out.add(w);
      continue;
    }
    if (STOP.has(w) || (w.length < 3 && !SAME[w])) continue;
    out.add(norm(w));
  }
  return out;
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

/** True when every keyword of the term appears in the text. */
export function hasTerm(text: string, term: string): boolean {
  const kt = keywords(term);
  if (kt.size === 0) return false;
  const kx = keywords(text);
  for (const w of kt) if (!kx.has(w)) return false;
  return true;
}
