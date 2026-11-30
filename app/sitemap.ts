import type { MetadataRoute } from "next";
import { getLatestDay } from "@/lib/content";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const day = getLatestDay();
  const updated = day ? new Date(`${day.date}T06:00:00+05:00`) : new Date();
  const daily = ["", "/today", "/words", "/precis", "/fixit"].map((p) => ({
    url: `${SITE.url}${p}`,
    lastModified: updated,
    changeFrequency: "daily" as const,
    priority: p === "" ? 1 : 0.8,
  }));
  const challenges = (day?.brief ?? []).map((b) => ({
    url: `${SITE.url}/challenge/${b.id}`,
    lastModified: updated,
    changeFrequency: "daily" as const,
    priority: 0.6,
  }));
  return [...daily, ...challenges];
}
