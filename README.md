# CSS Nukta (hamraah-css)

Daily English and current affairs practice for CSS aspirants: a news brief, a factbook challenge, a précis drill (Word Budget) and a grammar puzzle (Daily Fix-it). Live at **css.hamraahadvisors.com** via Vercel; each push to `main` deploys.

## How daily content works

Each day is one file: `content/days/YYYY-MM-DD.json`. The site always shows the newest file.

1. Every morning a draft file for the day is prepared on a branch and opened as a pull request.
2. Rashida reviews it (about 10 minutes) and merges it. Merging is the approval: nothing reaches students before that.
3. Vercel deploys and the new day goes live.

Rules for content: summaries and factbook points are written in our own words with a link to the original story. Never paste newspaper text. Précis passages must be our own writing or public domain. Run `npm run validate-content` before merging; it checks the format, word limits and answer keys.

## AI checking

Set `ANTHROPIC_API_KEY` in Vercel (Project → Settings → Environment Variables) to switch on AI feedback for factbook points and précis. The AI judges points only against that day's approved summary and model points. Without the key, or if the AI call fails, the site falls back to a simpler built-in check, so students are never blocked.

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
