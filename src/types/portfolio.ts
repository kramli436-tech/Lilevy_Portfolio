export type Locale = "id" | "en";

export type FeedSource =
  | "github"
  | "blogger"
  | "youtube"
  | "wattpad"
  | "instagram"
  | "tiktok"
  | "facebook";

export type InformationTab =
  | "all"
  | "github"
  | "blogger"
  | "youtube"
  | "wattpad"
  | "social";

export type PlatformSyncState = "live" | "cached" | "relay";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface ReleaseAsset {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  downloadCount: number;
  downloadUrl: string;
  contentType?: string;
}

export interface GithubRelease {
  tag: string;
  name: string;
  publishedAt: string;
  body: string;
  htmlUrl: string;
  assets: ReleaseAsset[];
}

export interface GithubRepoItem {
  name: string;
  code: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  homepage: string | null;
  defaultBranch: string;
  sourceZipUrl: string;
  previewImage: string | null;
  altDownloadUrl?: string | null;
  altDownloadLabel?: string | null;
  releases: GithubRelease[];
  isPinned?: boolean;
  isPrimary?: boolean;
}

export interface BloggerPostItem {
  id: string;
  title: string;
  publishedAt: string;
  updatedAt: string;
  url: string;
  labels: string[];
  thumbnail: string | null;
  excerpt: string;
  contentHtml: string;
}

export interface YoutubeVideoItem {
  id: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnail: string;
  description: string;
}

export interface WattpadWorkItem {
  id: string;
  code: string;
  title: string;
  edition: string;
  publishedAt: string;
  cover: string;
  url: string;
  genres: string[];
  summary: LocalizedText;
  reads?: number;
  votes?: number;
  parts?: number;
}

export interface SocialHighlightItem {
  id: string;
  code: string;
  platform: "instagram" | "tiktok";
  handle: string;
  title: LocalizedText;
  summary: LocalizedText;
  tool: string;
  thumbnail: string;
  url: string;
  publishedAt: string;
}

export interface BroadcastItem {
  id: string;
  platform: "facebook";
  title: LocalizedText;
  summary: LocalizedText;
  url: string;
  publishedAt: string;
}

export interface UnifiedInfoEntry {
  id: string;
  source: FeedSource;
  category: Exclude<InformationTab, "all">;
  title: string;
  titleLocalized?: LocalizedText;
  summary: string;
  summaryLocalized?: LocalizedText;
  contentHtml?: string;
  publishedAt: string;
  url: string;
  thumbnail: string | null;
  metaTag: string;
  downloadUrl?: string;
  downloadLabel?: string;
  youtubeId?: string;
}

export interface SourceSyncStatus {
  github: PlatformSyncState;
  blogger: PlatformSyncState;
  youtube: PlatformSyncState;
  wattpad: PlatformSyncState;
  instagram: PlatformSyncState;
  tiktok: PlatformSyncState;
  facebook: PlatformSyncState;
  syncedAt: string;
  liveCount: number;
}

export interface PortfolioFeedPayload {
  repos: GithubRepoItem[];
  bloggerPosts: BloggerPostItem[];
  youtubeVideos: YoutubeVideoItem[];
  wattpadWorks: WattpadWorkItem[];
  socialHighlights: SocialHighlightItem[];
  broadcasts: BroadcastItem[];
  informationEntries: UnifiedInfoEntry[];
  syncStatus: SourceSyncStatus;
}
