import type { WattpadWorkItem } from "@/types/portfolio";

const WATTPAD_USER = "L1levy";
const WATTPAD_API_URL = `https://www.wattpad.com/api/v3/users/${WATTPAD_USER}/stories?fields=stories(id,title,description,cover,url,modifyDate,createDate,numParts,readCount,voteCount,tags,language)&limit=20`;

interface RawWattpadStory {
  id: string;
  title: string;
  description?: string;
  cover?: string;
  url?: string;
  modifyDate?: string;
  createDate?: string;
  numParts?: number;
  readCount?: number;
  voteCount?: number;
  tags?: string[];
  language?: { id?: number; name?: string };
}

interface RawWattpadResponse {
  stories?: RawWattpadStory[];
}

function cleanDescription(text: string | undefined, fallback: string): string {
  const cleaned = (text || "")
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return cleaned.length > 260 ? `${cleaned.slice(0, 257).trimEnd()}...` : cleaned;
}

export async function fetchWattpadWorks(
  options: { realtime?: boolean } = {}
): Promise<WattpadWorkItem[]> {
  const realtime = Boolean(options.realtime);
  const res = await fetch(WATTPAD_API_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
      Accept: "application/json"
    },
    ...(realtime ? { cache: "no-store" as const } : { next: { revalidate: 60 } })
  });

  if (!res.ok) {
    throw new Error(`Wattpad API returned ${res.status}`);
  }

  const data = (await res.json()) as RawWattpadResponse;
  const stories = data.stories ?? [];

  return stories.map((story, idx) => {
    const langName = story.language?.name || "Bahasa Indonesia";
    const isEn = /english/i.test(langName) || /\benglish\b|\btl\b/i.test(story.title);
    const edition = isEn ? "English Edition" : "Edisi Indonesia";
    const desc = cleanDescription(
      story.description,
      `Karya fiksi ${story.title} oleh L1levy di Wattpad.`
    );

    return {
      id: `wp-${story.id}`,
      code: `LIT-${String(idx + 1).padStart(2, "0")}`,
      title: story.title.trim(),
      edition,
      publishedAt: story.modifyDate || story.createDate || new Date().toISOString(),
      cover:
        story.cover ||
        `https://img.wattpad.com/cover/${story.id}-256-k0.jpg`,
      url: story.url || `https://www.wattpad.com/story/${story.id}`,
      genres: (story.tags || []).slice(0, 4),
      summary: {
        id: desc,
        en: desc
      },
      reads: story.readCount,
      votes: story.voteCount,
      parts: story.numParts
    };
  });
}
