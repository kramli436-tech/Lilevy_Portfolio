import type { BloggerPostItem } from "@/types/portfolio";
import { sanitizeBloggerHtml, stripHtmlToExcerpt } from "./format";

const BLOGGER_FEED_URL =
  "https://muhamadramlikw.blogspot.com/feeds/posts/default?alt=json&max-results=100";

interface RawBloggerEntry {
  id?: { $t?: string };
  title?: { $t?: string };
  published?: { $t?: string };
  updated?: { $t?: string };
  content?: { $t?: string };
  summary?: { $t?: string };
  category?: Array<{ term?: string }>;
  media$thumbnail?: { url?: string };
  link?: Array<{ rel?: string; href?: string }>;
}

interface RawBloggerFeed {
  feed?: {
    entry?: RawBloggerEntry[];
  };
}

function upgradeBloggerThumb(url: string | null): string | null {
  if (!url) return null;
  return url.replace(/\/s\d+(-w\d+-h\d+)?-c\//i, "/s1200/");
}

export async function fetchAllBloggerPosts(
  options: { realtime?: boolean } = {}
): Promise<BloggerPostItem[]> {
  const realtime = Boolean(options.realtime);
  const res = await fetch(BLOGGER_FEED_URL, {
    headers: { "User-Agent": "lilevy-portfolio-nextjs" },
    ...(realtime ? { cache: "no-store" as const } : { next: { revalidate: 60 } })
  });

  if (!res.ok) {
    throw new Error(`Blogger feed returned ${res.status}`);
  }

  const data = (await res.json()) as RawBloggerFeed;
  const entries = data.feed?.entry ?? [];

  return entries.map((entry, idx) => {
    const rawHtml = entry.content?.$t || entry.summary?.$t || "";
    const altLink =
      entry.link?.find((l) => l.rel === "alternate")?.href ||
      "https://muhamadramlikw.blogspot.com/?m=1";

    return {
      id: entry.id?.$t || `blogger-${idx}`,
      title: (entry.title?.$t || "Untitled Post").trim(),
      publishedAt: entry.published?.$t || new Date().toISOString(),
      updatedAt: entry.updated?.$t || entry.published?.$t || new Date().toISOString(),
      url: altLink,
      labels: (entry.category || [])
        .map((c) => c.term)
        .filter((t): t is string => Boolean(t)),
      thumbnail: upgradeBloggerThumb(entry.media$thumbnail?.url ?? null),
      excerpt: stripHtmlToExcerpt(rawHtml, 210),
      contentHtml: sanitizeBloggerHtml(rawHtml)
    };
  });
}
