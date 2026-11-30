# CSS Nukta (hamraah-css)

Daily English and current affairs practice for CSS aspirants: a news brief, a factbook challenge, a précis drill (Word Budget) and a grammar puzzle (Daily Fix-it). Live at **css.hamraahadvisors.com** via Vercel; each push to `main` deploys.

## How daily content works

Each day is one file: `content/days/YYYY-MM-DD.json`. The site always shows the newest file.

1. Every morning a draft file for the day is prepared on a branch and opened as a pull request.
2. Rashida reviews it (about 10 minutes) and merges it. Merging is the approval: nothing reaches students before that.
3. Vercel deploys and the new day goes live.

Rules for content: summaries and factbook points are written in our own words with a link to the original story. Never paste newspaper text. Précis passages must be our own writing or public domain. Each model point also needs `alts` (at least 2 other ways a student might write it, in simple English) and, where it has figures or names, `keyTerms` (the exact facts that make it specific, such as "2.5 million" or "IOSCO"). The free check uses these to recognise correct answers. From 1 Dec 2026 every day also needs `vocab`: exactly 10 words or short phrases taken from that day's stories. Each has `word`, `pos`, a simple `meaning`, `urdu`, `storyId` (a brief id), `inNews` (one line in our own words on how it came up), `useIn` (exactly where a CSS student can use it, e.g. "Essay on governance: conclusion"), an exam-style `example` that uses the word, at least 2 `collocations`, and an optional `confuse` note. Choose precise, usable words (consensus, impunity, enforcement), not rare or showy ones: examiners penalise bombastic English. Run `npm run validate-content` before merging; it checks the format, word limits and answer keys.

## AI checking

Set `ANTHROPIC_API_KEY` in Vercel (Project → Settings → Environment Variables) to switch on AI feedback for factbook points and précis. The AI judges points only against that day's approved summary and model points. Without the key, or if the AI call fails, the site uses the free built-in check (`lib/fallback.ts`), so students are never blocked. The free check matches points against each model point and its `alts`, understands common synonyms and short forms (govt, hike, cap, bn, %), and requires the key facts for a point to count as fully valid.

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run validate-content
```

- `lib/site.ts`: site name and tagline.
- `lib/ai.ts`: AI checking prompts and model.
- `lib/fallback.ts`: built-in checking without AI.
- `lib/factbook.ts`: the student's factbook and streak, saved on their own device for the pilot (accounts come later).
