// Checks every daily content file before it is published. Run: npm run validate-content
import fs from "node:fs";
import path from "node:path";

const dir = path.join(process.cwd(), "content", "days");
const words = (s) => (s.match(/[A-Za-z0-9'’-]+/g) ?? []).length;
let failed = false;
const fail = (file, msg) => { failed = true; console.error(`✗ ${file}: ${msg}`); };

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")); } catch (e) { fail(file, `not valid JSON (${e.message})`); continue; }
  if (`${d.date}.json` !== file) fail(file, "date does not match file name");
  if (!Array.isArray(d.brief) || d.brief.length === 0) fail(file, "brief is empty");
  const ids = new Set();
  for (const b of d.brief ?? []) {
    for (const k of ["id", "headline", "source", "url", "syllabus", "topic", "summary", "whyItMatters"]) if (!b[k]) fail(file, `brief item missing ${k}`);
    if (ids.has(b.id)) fail(file, `duplicate id ${b.id}`);
    ids.add(b.id);
    if (!/^https:\/\//.test(b.url ?? "")) fail(file, `${b.id}: url must start with https://`);
    if (words(b.summary ?? "") > 130) fail(file, `${b.id}: summary over 130 words`);
    for (const p of b.modelPoints ?? []) {
      if (!p.point || !p.why) fail(file, `${b.id}: model point missing text or why`);
      for (const k of ["alts", "keyTerms"]) {
        if (p[k] !== undefined && !(Array.isArray(p[k]) && p[k].every((x) => typeof x === "string" && x.trim()))) fail(file, `${b.id}: ${k} must be a list of text`);
      }
      if (!p.alts || p.alts.length < 2) fail(file, `${b.id}: each model point needs at least 2 alts (other phrasings) for the free check`);
      const all = [p.point, ...(p.alts ?? [])].join(" ").toLowerCase().replace(/(\d),(?=\d{3})/g, "$1");
      for (const k of p.keyTerms ?? []) if (!all.includes(k.toLowerCase().replace(/(\d),(?=\d{3})/g, "$1"))) fail(file, `${b.id}: key term "${k}" is not in the point or its alts`);
    }
  }
  const p = d.precis ?? {};
  for (const k of ["title", "passage", "credit", "wordLimit", "modelPrecis", "modelTitle"]) if (!p[k]) fail(file, `precis missing ${k}`);
  if (!Array.isArray(p.keyIdeas) || p.keyIdeas.length < 2) fail(file, "precis needs at least 2 key ideas");
  if (p.modelPrecis && words(p.modelPrecis) > p.wordLimit) fail(file, `model précis is ${words(p.modelPrecis)} words, over the ${p.wordLimit} limit`);
  for (const [i, f] of (d.fixit ?? []).entries()) {
    if (!f.prompt || !Array.isArray(f.options) || f.options.length < 2) fail(file, `fixit ${i + 1} incomplete`);
    if (!(f.answerIndex >= 0 && f.answerIndex < (f.options?.length ?? 0))) fail(file, `fixit ${i + 1} answerIndex out of range`);
  }
  // 10 words from the news: required from 1 Dec 2026 onwards.
  if (d.vocab === undefined) {
    if ((d.date ?? "") >= "2026-12-01") fail(file, "vocab is missing: add 10 words from today's stories (see README)");
  } else if (!Array.isArray(d.vocab) || d.vocab.length !== 10) {
    fail(file, "vocab must have exactly 10 words");
  } else {
    const seenWords = new Set();
    for (const [i, v] of d.vocab.entries()) {
      const tag = `vocab ${i + 1} (${v.word ?? "?"})`;
      for (const k of ["word", "pos", "meaning", "storyId", "inNews", "useIn", "example"]) if (!v[k] || typeof v[k] !== "string") fail(file, `${tag}: missing ${k}`);
      if (!Array.isArray(v.collocations) || v.collocations.length < 2) fail(file, `${tag}: needs at least 2 collocations`);
      if (v.storyId && !ids.has(v.storyId)) fail(file, `${tag}: storyId "${v.storyId}" is not a brief id`);
      const w = (v.word ?? "").toLowerCase();
      if (seenWords.has(w)) fail(file, `${tag}: duplicate word`);
      seenWords.add(w);
      const root = w.split(" ")[0].slice(0, Math.max(4, w.split(" ")[0].length - 3));
      if (root && !(v.example ?? "").toLowerCase().includes(root)) fail(file, `${tag}: the example sentence must use the word`);
    }
  }
  if (!failed) console.log(`✓ ${file}`);
}
process.exit(failed ? 1 : 0);
