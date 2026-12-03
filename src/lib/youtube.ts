import type { YoutubeVideoItem } from "@/types/portfolio";

const YOUTUBE_CHANNEL_ID = "UC9Hidbmd7-cTS2xplPsqTkg";
const YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return match ? decodeXmlEntities(match[1].trim()) : "";
}

export async function fetchYoutubeVideos(
  options: { realtime?: boolean } = {}
): Promise<YoutubeVideoItem[]> {
  const realtime = Boolean(options.realtime);
  const res = await fetch(YOUTUBE_RSS_URL, {
    headers: { "User-Agent": "lilevy-portfolio-nextjs" },
    ...(realtime ? { cache: "no-store" as const } : { next: { revalidate: 60 } })
  });

  if (!res.ok) {
    throw new Error(`YouTube RSS returned ${res.status}`);
  }

  const xml = await res.text();
  const entryBlocks = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];

  return entryBlocks.slice(0, 12).map((block) => {
    const id = extractTag(block, "yt:videoId");
    const title = extractTag(block, "title");
    const publishedAt = extractTag(block, "published");
    const description = extractTag(block, "media:description").slice(0, 260);
    const thumbMatch = block.match(/<media:thumbnail[^>]*url="([^"]+)"/i);

    return {
      id,
      title,
      publishedAt,
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnail: thumbMatch?.[1] || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      description
    };
  });
}
