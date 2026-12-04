import wattpadData from "@content/wattpad.json";
import socialData from "@content/social-highlights.json";
import broadcastData from "@content/broadcasts.json";
import fallbackSnapshot from "@content/fallback-snapshot.json";
import type {
  BloggerPostItem,
  BroadcastItem,
  GithubRepoItem,
  PlatformSyncState,
  PortfolioFeedPayload,
  SocialHighlightItem,
  UnifiedInfoEntry,
  WattpadWorkItem,
  YoutubeVideoItem
} from "@/types/portfolio";
import { fetchGithubRepos, sortAndIndexFeaturedRepos } from "./github";
import { fetchAllBloggerPosts } from "./blogger";
import { fetchYoutubeVideos } from "./youtube";
import { fetchWattpadWorks } from "./wattpad";
import { fetchLiveSocialFeeds } from "./social-feeds";

function buildUnifiedEntries(
  repos: GithubRepoItem[],
  bloggerPosts: BloggerPostItem[],
  youtubeVideos: YoutubeVideoItem[],
  wattpadWorks: WattpadWorkItem[],
  socialHighlights: SocialHighlightItem[],
  broadcasts: BroadcastItem[]
): UnifiedInfoEntry[] {
  const items: UnifiedInfoEntry[] = [];

  for (const repo of repos) {
    const latest = repo.releases[0];
    const primaryAsset = latest?.assets[0];
    items.push({
      id: `gh-${repo.name}`,
      source: "github",
      category: "github",
      title: latest ? `${repo.name} (${latest.tag})` : repo.name,
      summary:
        repo.description ||
        (latest?.body ? latest.body.slice(0, 220) : "GitHub repository by kramli436-tech."),
      publishedAt: latest?.publishedAt || repo.updatedAt,
      url: latest?.htmlUrl || repo.htmlUrl,
      thumbnail: repo.previewImage,
      metaTag: repo.isPrimary
        ? latest
          ? `Proyek Utama · ${latest.tag}`
          : "Proyek Utama"
        : latest
          ? `Rilis ${latest.tag}`
          : repo.isPinned
            ? "Pinned"
            : "Starred",
      downloadUrl: primaryAsset?.downloadUrl || repo.sourceZipUrl,
      downloadLabel: primaryAsset
        ? `${primaryAsset.name} (${primaryAsset.sizeLabel})`
        : `${repo.name}-main.zip`
    });
  }

  for (const post of bloggerPosts) {
    items.push({
      id: `bg-${post.id}`,
      source: "blogger",
      category: "blogger",
      title: post.title,
      summary: post.excerpt || post.title,
      contentHtml: post.contentHtml,
      publishedAt: post.publishedAt,
      url: post.url,
      thumbnail: post.thumbnail,
      metaTag: post.labels[0] || "BLOGGER"
    });
  }

  for (const video of youtubeVideos) {
    items.push({
      id: `yt-${video.id}`,
      source: "youtube",
      category: "youtube",
      title: video.title,
      summary: video.description || video.title,
      publishedAt: video.publishedAt,
      url: video.url,
      thumbnail: video.thumbnail,
      metaTag: "YOUTUBE",
      youtubeId: video.id
    });
  }

  for (const work of wattpadWorks) {
    items.push({
      id: work.id,
      source: "wattpad",
      category: "wattpad",
      title: work.title,
      summary: work.summary.id,
      summaryLocalized: work.summary,
      publishedAt: work.publishedAt,
      url: work.url,
      thumbnail: work.cover,
      metaTag: work.edition.toUpperCase()
    });
  }

  for (const social of socialHighlights) {
    items.push({
      id: social.id,
      source: social.platform,
      category: "social",
      title: social.title.id,
      titleLocalized: social.title,
      summary: social.summary.id,
      summaryLocalized: social.summary,
      publishedAt: social.publishedAt,
      url: social.url,
      thumbnail: social.thumbnail,
      metaTag: `${social.platform.toUpperCase()} / ${social.tool}`
    });
  }

  for (const b of broadcasts) {
    items.push({
      id: b.id,
      source: b.platform,
      category: "social",
      title: b.title.id,
      titleLocalized: b.title,
      summary: b.summary.id,
      summaryLocalized: b.summary,
      publishedAt: b.publishedAt,
      url: b.url,
      thumbnail: null,
      metaTag: "FACEBOOK"
    });
  }

  return items.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getPortfolioFeeds(
  options: { realtime?: boolean } = {}
): Promise<PortfolioFeedPayload> {
  const snapshot = fallbackSnapshot as unknown as {
    repos: GithubRepoItem[];
    bloggerPosts: BloggerPostItem[];
    youtubeVideos: YoutubeVideoItem[];
    syncedAt: string;
  };

  const fallbackSocial = socialData as SocialHighlightItem[];
  const fallbackBroadcasts = broadcastData as BroadcastItem[];
  const fallbackWattpad = wattpadData as WattpadWorkItem[];

  const [ghResult, bgResult, ytResult, wpResult, socialResult] =
    await Promise.allSettled([
      fetchGithubRepos(options),
      fetchAllBloggerPosts(options),
      fetchYoutubeVideos(options),
      fetchWattpadWorks(options),
      fetchLiveSocialFeeds(fallbackSocial, fallbackBroadcasts, options)
    ]);

  const repos =
    ghResult.status === "fulfilled" && ghResult.value.length > 0
      ? ghResult.value
      : sortAndIndexFeaturedRepos(snapshot.repos);
  const bloggerPosts =
    bgResult.status === "fulfilled" && bgResult.value.length > 0
      ? bgResult.value
      : snapshot.bloggerPosts;
  const youtubeVideos =
    ytResult.status === "fulfilled" && ytResult.value.length > 0
      ? ytResult.value
      : snapshot.youtubeVideos;
  const wattpadWorks =
    wpResult.status === "fulfilled" && wpResult.value.length > 0
      ? wpResult.value
      : fallbackWattpad;

  const socialHighlights =
    socialResult.status === "fulfilled"
      ? [...socialResult.value.instagramItems, ...socialResult.value.tiktokItems]
      : fallbackSocial;
  const broadcasts =
    socialResult.status === "fulfilled"
      ? socialResult.value.facebookItems
      : fallbackBroadcasts;

  const states: Record<
    "github" | "blogger" | "youtube" | "wattpad" | "instagram" | "tiktok" | "facebook",
    PlatformSyncState
  > = {
    github: ghResult.status === "fulfilled" ? "live" : "cached",
    blogger: bgResult.status === "fulfilled" ? "live" : "cached",
    youtube: ytResult.status === "fulfilled" ? "live" : "cached",
    wattpad: wpResult.status === "fulfilled" ? "live" : "cached",
    instagram:
      socialResult.status === "fulfilled" ? socialResult.value.status.instagram : "relay",
    tiktok:
      socialResult.status === "fulfilled" ? socialResult.value.status.tiktok : "relay",
    facebook:
      socialResult.status === "fulfilled" ? socialResult.value.status.facebook : "relay"
  };

  const liveCount = Object.values(states).filter((s) => s === "live").length;

  return {
    repos,
    bloggerPosts,
    youtubeVideos,
    wattpadWorks,
    socialHighlights,
    broadcasts,
    informationEntries: buildUnifiedEntries(
      repos,
      bloggerPosts,
      youtubeVideos,
      wattpadWorks,
      socialHighlights,
      broadcasts
    ),
    syncStatus: {
      ...states,
      syncedAt: new Date().toISOString(),
      liveCount
    }
  };
}
