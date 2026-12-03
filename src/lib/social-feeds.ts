import type {
  BroadcastItem,
  PlatformSyncState,
  SocialHighlightItem
} from "@/types/portfolio";

interface ParsedFeedItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  thumbnail: string | null;
  publishedAt: string;
}

function decodeXml(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractXmlTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? decodeXml(m[1]) : "";
}

function parseRssOrAtom(xml: string, fallbackUrl: string): ParsedFeedItem[] {
  const blocks =
    xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ??
    xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ??
    [];

  return blocks.slice(0, 8).map((block, idx) => {
    const title = extractXmlTag(block, "title") || "Social Update";
    const summary =
      extractXmlTag(block, "description") ||
      extractXmlTag(block, "summary") ||
      extractXmlTag(block, "content") ||
      title;
    const linkTag = extractXmlTag(block, "link");
    const atomHref = block.match(/<link[^>]+href="([^"]+)"/i)?.[1] || "";
    const url = linkTag || atomHref || fallbackUrl;
    const pub =
      extractXmlTag(block, "pubDate") ||
      extractXmlTag(block, "published") ||
      extractXmlTag(block, "updated") ||
      new Date().toISOString();
    const thumb =
      block.match(/<media:thumbnail[^>]+url="([^"]+)"/i)?.[1] ||
      block.match(/<media:content[^>]+url="([^"]+)"/i)?.[1] ||
      block.match(/<enclosure[^>]+url="([^"]+)"/i)?.[1] ||
      block.match(/<img[^>]+src="([^"]+)"/i)?.[1] ||
      null;

    const parsedDate = Number.isNaN(Date.parse(pub))
      ? new Date().toISOString()
      : new Date(pub).toISOString();

    return {
      id: `${idx}-${url.slice(-16)}`,
      title: title.slice(0, 140),
      summary: summary.slice(0, 240),
      url,
      thumbnail: thumb,
      publishedAt: parsedDate
    };
  });
}

async function fetchGenericFeed(
  feedUrl: string,
  fallbackUrl: string,
  realtime: boolean
): Promise<ParsedFeedItem[]> {
  const res = await fetch(feedUrl, {
    headers: { "User-Agent": "lilevy-portfolio-nextjs" },
    ...(realtime ? { cache: "no-store" as const } : { next: { revalidate: 60 } })
  });
  if (!res.ok) {
    throw new Error(`Social feed ${res.status}`);
  }
  const text = await res.text();
  const trimmed = text.trim();

  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    const json = JSON.parse(trimmed) as {
      items?: Array<{
        id?: string;
        title?: string;
        content_text?: string;
        summary?: string;
        url?: string;
        image?: string;
        date_published?: string;
      }>;
      data?: Array<{
        id?: string;
        caption?: string;
        message?: string;
        permalink?: string;
        permalink_url?: string;
        media_url?: string;
        thumbnail_url?: string;
        full_picture?: string;
        timestamp?: string;
        created_time?: string;
      }>;
    };

    if (Array.isArray(json.items)) {
      return json.items.slice(0, 8).map((it, idx) => ({
        id: it.id || `json-${idx}`,
        title: (it.title || it.summary || it.content_text || "Social Post").slice(0, 140),
        summary: (it.summary || it.content_text || it.title || "").slice(0, 240),
        url: it.url || fallbackUrl,
        thumbnail: it.image || null,
        publishedAt: it.date_published || new Date().toISOString()
      }));
    }

    if (Array.isArray(json.data)) {
      return json.data.slice(0, 8).map((it, idx) => {
        const rawText = (it.caption || it.message || "Live Social Update").trim();
        return {
          id: it.id || `graph-${idx}`,
          title: rawText.split("\n")[0].slice(0, 140),
          summary: rawText.slice(0, 240),
          url: it.permalink || it.permalink_url || fallbackUrl,
          thumbnail: it.thumbnail_url || it.media_url || it.full_picture || null,
          publishedAt: it.timestamp || it.created_time || new Date().toISOString()
        };
      });
    }
  }

  return parseRssOrAtom(trimmed, fallbackUrl);
}

export interface LiveSocialResult {
  instagramItems: SocialHighlightItem[];
  tiktokItems: SocialHighlightItem[];
  facebookItems: BroadcastItem[];
  status: {
    instagram: PlatformSyncState;
    tiktok: PlatformSyncState;
    facebook: PlatformSyncState;
  };
}

export async function fetchLiveSocialFeeds(
  fallbackSocial: SocialHighlightItem[],
  fallbackBroadcasts: BroadcastItem[],
  options: { realtime?: boolean } = {}
): Promise<LiveSocialResult> {
  const realtime = Boolean(options.realtime);
  const igUrl =
    process.env.SOCIAL_FEED_INSTAGRAM_URL ||
    (process.env.INSTAGRAM_ACCESS_TOKEN
      ? `https://graph.instagram.com/me/media?fields=id,caption,media_url,thumbnail_url,permalink,timestamp&limit=6&access_token=${encodeURIComponent(process.env.INSTAGRAM_ACCESS_TOKEN)}`
      : null);

  const ttUrl = process.env.SOCIAL_FEED_TIKTOK_URL || null;

  const fbUrl =
    process.env.SOCIAL_FEED_FACEBOOK_URL ||
    (process.env.FACEBOOK_PAGE_ID && process.env.FACEBOOK_ACCESS_TOKEN
      ? `https://graph.facebook.com/v20.0/${encodeURIComponent(process.env.FACEBOOK_PAGE_ID)}/posts?fields=id,message,created_time,permalink_url,full_picture&limit=6&access_token=${encodeURIComponent(process.env.FACEBOOK_ACCESS_TOKEN)}`
      : null);

  const [igRes, ttRes, fbRes] = await Promise.allSettled([
    igUrl
      ? fetchGenericFeed(igUrl, "https://www.instagram.com/lilevy_ae/", realtime)
      : Promise.resolve(null),
    ttUrl
      ? fetchGenericFeed(ttUrl, "https://vm.tiktok.com/ZS9Pcf8q8hGbw-h03kq/", realtime)
      : Promise.resolve(null),
    fbUrl
      ? fetchGenericFeed(
          fbUrl,
          "https://www.facebook.com/profile.php?id=61555030996402",
          realtime
        )
      : Promise.resolve(null)
  ]);

  const defaultIg = fallbackSocial.filter((s) => s.platform === "instagram");
  const defaultTt = fallbackSocial.filter((s) => s.platform === "tiktok");

  const igLive =
    igRes.status === "fulfilled" && Array.isArray(igRes.value) && igRes.value.length > 0;
  const ttLive =
    ttRes.status === "fulfilled" && Array.isArray(ttRes.value) && ttRes.value.length > 0;
  const fbLive =
    fbRes.status === "fulfilled" && Array.isArray(fbRes.value) && fbRes.value.length > 0;

  const instagramItems: SocialHighlightItem[] = igLive
    ? igRes.value!.map((it, i) => ({
        id: `ig-live-${it.id}`,
        code: `IG-${String(i + 1).padStart(2, "0")}`,
        platform: "instagram",
        handle: "@lilevy_ae",
        title: { id: it.title, en: it.title },
        summary: { id: it.summary, en: it.summary },
        tool: "Instagram Live",
        thumbnail: it.thumbnail || defaultIg[0]?.thumbnail || "",
        url: it.url,
        publishedAt: it.publishedAt
      }))
    : defaultIg;

  const tiktokItems: SocialHighlightItem[] = ttLive
    ? ttRes.value!.map((it, i) => ({
        id: `tt-live-${it.id}`,
        code: `TT-${String(i + 1).padStart(2, "0")}`,
        platform: "tiktok",
        handle: "@lilevy.amv",
        title: { id: it.title, en: it.title },
        summary: { id: it.summary, en: it.summary },
        tool: "TikTok Live",
        thumbnail: it.thumbnail || defaultTt[0]?.thumbnail || "",
        url: it.url,
        publishedAt: it.publishedAt
      }))
    : defaultTt;

  const facebookItems: BroadcastItem[] = fbLive
    ? fbRes.value!.map((it) => ({
        id: `fb-live-${it.id}`,
        platform: "facebook",
        title: { id: it.title, en: it.title },
        summary: { id: it.summary, en: it.summary },
        url: it.url,
        publishedAt: it.publishedAt
      }))
    : fallbackBroadcasts;

  return {
    instagramItems,
    tiktokItems,
    facebookItems,
    status: {
      instagram: igLive ? "live" : "relay",
      tiktok: ttLive ? "live" : "relay",
      facebook: fbLive ? "live" : "relay"
    }
  };
}
