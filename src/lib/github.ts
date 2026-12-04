import type { GithubRepoItem, GithubRelease } from "@/types/portfolio";
import { formatBytes } from "./format";

const GITHUB_USER = "kramli436-tech";
export const PRIMARY_REPO_NAME = "Lilevy_Comics";

const FALLBACK_PINNED = [
  "Lilevy_Comics",
  "AndroidMirror",
  "Chess-Assistant-Auto-Move-Tool"
];

const KNOWN_PREVIEW_IMAGES: Record<string, string> = {
  Lilevy_Comics:
    "https://raw.githubusercontent.com/kramli436-tech/Lilevy_Comics/main/lilevy-comics-showcase.jpeg",
  AndroidMirror:
    "https://raw.githubusercontent.com/kramli436-tech/AndroidMirror/main/Screenshot.png",
  "Chess-Assistant-Auto-Move-Tool":
    "https://raw.githubusercontent.com/kramli436-tech/Chess-Assistant-Auto-Move-Tool/main/assets/Logo.jpg",
  Orkomsistemdigital:
    "https://raw.githubusercontent.com/kramli436-tech/Orkomsistemdigital/main/bilangan%20desimal%20ke%20biner.drawio.png"
};

const KNOWN_ALT_DOWNLOADS: Record<string, { url: string; label: string }> = {
  Lilevy_Comics: {
    url: "https://www.mediafire.com/file/2btcpnm0sg4ysi1/Lilevy_Comics_V4.0.0.apk/file",
    label: "MediaFire"
  }
};

interface RawGithubRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  homepage: string | null;
  default_branch: string;
  fork: boolean;
}

interface RawGithubRelease {
  tag_name: string;
  name: string | null;
  published_at: string;
  body: string | null;
  html_url: string;
  assets: Array<{
    name: string;
    size: number;
    download_count: number;
    browser_download_url: string;
    content_type?: string;
  }>;
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "lilevy-portfolio-nextjs"
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchPinnedRepoNames(realtime: boolean): Promise<string[]> {
  try {
    const res = await fetch(`https://github.com/${GITHUB_USER}`, {
      headers: { "User-Agent": "lilevy-portfolio-nextjs" },
      ...(realtime ? { cache: "no-store" as const } : { next: { revalidate: 60 } })
    });
    if (!res.ok) return FALLBACK_PINNED;
    const html = await res.text();
    const pinnedSection =
      html.match(/js-pinned-items-reorder-list[\s\S]*?<\/ol>/i)?.[0] || "";
    const matches = [
      ...pinnedSection.matchAll(
        new RegExp(`href="/${GITHUB_USER}/([^"/?#]+)"`, "gi")
      )
    ].map((m) => m[1]);
    const unique = [...new Set(matches)];
    return unique.length > 0 ? unique : FALLBACK_PINNED;
  } catch {
    return FALLBACK_PINNED;
  }
}

export function sortAndIndexFeaturedRepos(
  repos: GithubRepoItem[],
  pinnedNames: string[] = FALLBACK_PINNED
): GithubRepoItem[] {
  const pinnedOrder = new Map(pinnedNames.map((n, idx) => [n.toLowerCase(), idx]));
  const filtered = repos.filter(
    (r) =>
      r.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase() ||
      pinnedOrder.has(r.name.toLowerCase()) ||
      r.stars > 0
  );

  const sorted = [...filtered].sort((a, b) => {
    const aPrimary = a.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase() ? 1 : 0;
    const bPrimary = b.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase() ? 1 : 0;
    if (aPrimary !== bPrimary) return bPrimary - aPrimary;

    const aPin = pinnedOrder.has(a.name.toLowerCase())
      ? pinnedOrder.get(a.name.toLowerCase())!
      : 999;
    const bPin = pinnedOrder.has(b.name.toLowerCase())
      ? pinnedOrder.get(b.name.toLowerCase())!
      : 999;
    if (aPin !== bPin) return aPin - bPin;

    if (b.stars !== a.stars) return b.stars - a.stars;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return sorted.map((repo) => {
    const alt = KNOWN_ALT_DOWNLOADS[repo.name];
    return {
      ...repo,
      code: repo.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase() ? "Utama" : "GitHub",
      altDownloadUrl: repo.altDownloadUrl ?? alt?.url ?? null,
      altDownloadLabel: repo.altDownloadLabel ?? alt?.label ?? null,
      isPinned: pinnedOrder.has(repo.name.toLowerCase()),
      isPrimary: repo.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase()
    };
  });
}

export async function fetchGithubRepos(
  options: { realtime?: boolean } = {}
): Promise<GithubRepoItem[]> {
  const realtime = Boolean(options.realtime);
  const fetchOpts = realtime
    ? { headers: githubHeaders(), cache: "no-store" as const }
    : { headers: githubHeaders(), next: { revalidate: 60 } };

  const [pinnedNames, res] = await Promise.all([
    fetchPinnedRepoNames(realtime),
    fetch(
      `https://api.github.com/users/${GITHUB_USER}/repos?per_page=50&sort=updated`,
      fetchOpts
    )
  ]);

  if (!res.ok) {
    throw new Error(`GitHub repos API returned ${res.status}`);
  }

  const rawRepos = (await res.json()) as RawGithubRepo[];
  const pinnedSet = new Set(pinnedNames.map((n) => n.toLowerCase()));

  // Only include pinned or starred non-fork repositories (plus primary Lilevy_Comics).
  const curatedRepos = rawRepos.filter(
    (r) =>
      !r.fork &&
      (r.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase() ||
        pinnedSet.has(r.name.toLowerCase()) ||
        r.stargazers_count > 0)
  );

  const enriched = await Promise.all(
    curatedRepos.map(async (repo): Promise<GithubRepoItem> => {
      let releases: GithubRelease[] = [];
      try {
        const relRes = await fetch(
          `https://api.github.com/repos/${GITHUB_USER}/${encodeURIComponent(repo.name)}/releases?per_page=8`,
          fetchOpts
        );
        if (relRes.ok) {
          const rawRels = (await relRes.json()) as RawGithubRelease[];
          releases = rawRels.map((rel) => ({
            tag: rel.tag_name,
            name: rel.name || rel.tag_name,
            publishedAt: rel.published_at,
            body: (rel.body || "").trim(),
            htmlUrl: rel.html_url,
            assets: (rel.assets || []).map((a) => ({
              name: a.name,
              sizeBytes: a.size,
              sizeLabel: formatBytes(a.size),
              downloadCount: a.download_count,
              downloadUrl: a.browser_download_url,
              contentType: a.content_type
            }))
          }));
        }
      } catch {
        releases = [];
      }

      const branch = repo.default_branch || "main";
      return {
        name: repo.name,
        code: "GitHub",
        htmlUrl: repo.html_url,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updatedAt: repo.updated_at,
        homepage:
          repo.homepage && repo.homepage.trim().length > 0 ? repo.homepage : null,
        defaultBranch: branch,
        sourceZipUrl: `https://github.com/${GITHUB_USER}/${repo.name}/archive/refs/heads/${branch}.zip`,
        previewImage: KNOWN_PREVIEW_IMAGES[repo.name] ?? null,
        releases,
        isPinned: pinnedSet.has(repo.name.toLowerCase()),
        isPrimary: repo.name.toLowerCase() === PRIMARY_REPO_NAME.toLowerCase()
      };
    })
  );

  return sortAndIndexFeaturedRepos(enriched, pinnedNames);
}
