import { NextResponse } from "next/server";
import { getDay } from "@/lib/content";
import { aiEnabled, aiPrecisCheck } from "@/lib/ai";
import { basicPrecisCheck } from "@/lib/fallback";
import { allow, clientKey } from "@/lib/ratelimit";
import { countWords } from "@/lib/words";

export async function POST(req: Request) {
  if (!allow(`precis:${clientKey(req)}`, 15)) {
    return NextResponse.json({ error: "You have checked a lot of précis this hour. Try again later." }, { status: 429 });
  }
  const body = (await req.json().catch(() => null)) as { date?: string; text?: unknown } | null;
  const day = body?.date ? getDay(body.date) : null;
  if (!day) return NextResponse.json({ error: "This drill is not available." }, { status: 404 });
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, 4000) : "";
  if (countWords(text) < 10) {
    return NextResponse.json({ error: "Write your précis first (at least 10 words)." }, { status: 400 });
  }

  if (aiEnabled()) {
    try {
      return NextResponse.json(await aiPrecisCheck(day.precis, text));
    } catch (err) {
      console.error("AI précis check failed, using basic check", err);
    }
  }
  return NextResponse.json(basicPrecisCheck(day.precis, text));
}
