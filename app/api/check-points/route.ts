import { NextResponse } from "next/server";
import { getDay } from "@/lib/content";
import { aiEnabled, aiPointsCheck } from "@/lib/ai";
import { basicPointsCheck } from "@/lib/fallback";
import { allow, clientKey } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!allow(`points:${clientKey(req)}`)) {
    return NextResponse.json({ error: "You have checked a lot of answers this hour. Try again later." }, { status: 429 });
  }
  const body = (await req.json().catch(() => null)) as { date?: string; itemId?: string; points?: unknown } | null;
  const day = body?.date ? getDay(body.date) : null;
  const item = day?.brief.find((b) => b.id === body?.itemId);
  if (!item || item.modelPoints.length === 0) {
    return NextResponse.json({ error: "This story is not available for the challenge." }, { status: 404 });
  }
  const points = Array.isArray(body?.points)
    ? body.points.filter((p): p is string => typeof p === "string").map((p) => p.trim().slice(0, 400)).filter(Boolean).slice(0, 8)
    : [];
  if (points.length === 0) {
    return NextResponse.json({ error: "Write at least one point first." }, { status: 400 });
  }

  if (aiEnabled()) {
    try {
      return NextResponse.json(await aiPointsCheck(item, points));
    } catch (err) {
      console.error("AI points check failed, using basic check", err);
    }
  }
  return NextResponse.json(basicPointsCheck(item, points));
}
