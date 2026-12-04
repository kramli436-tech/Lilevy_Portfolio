"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type {
  BloggerPostItem,
  SocialHighlightItem,
  UnifiedInfoEntry,
  WattpadWorkItem,
  YoutubeVideoItem
} from "@/types/portfolio";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { formatDateCode } from "@/lib/format";
import { RevealBlock, TiltCard } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";
import {
  ChannelMark,
  ExternalIcon,
  PlayIcon
} from "@/components/icons/TacticalIcons";

interface CreativeArchiveProps {
  youtubeVideos: YoutubeVideoItem[];
  socialHighlights: SocialHighlightItem[];
  wattpadWorks: WattpadWorkItem[];
  bloggerPosts: BloggerPostItem[];
  onPlayVideo: (videoId: string, title: string) => void;
  onOpenBriefing: (entry: UnifiedInfoEntry) => void;
}

export function CreativeArchive({
  youtubeVideos,
  socialHighlights,
  wattpadWorks,
  bloggerPosts,
  onPlayVideo,
  onOpenBriefing
}: CreativeArchiveProps) {
  const { locale, t } = useLanguage();
  const { play } = useUiAudio();
  const prefersReduced = useReducedMotion();
  const [featuredVideoIdx, setFeaturedVideoIdx] = useState(0);

  const featuredVideo = youtubeVideos[featuredVideoIdx] ?? youtubeVideos[0];

  const openBloggerPost = (post: BloggerPostItem) => {
    play("click");
    onOpenBriefing({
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
  };

  return (
    <section
      id="works"
      className="section-shell-alt relative border-b border-(--border-subtle) py-16 sm:py-22"
    >
      <div className="mx-auto max-w-345 px-4 sm:px-6 xl:pr-28">
        <RevealBlock>
          <div className="border-b border-(--border-subtle) pb-6">
            <p className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-(--accent-teal)">
              <CipherDecodeText text={t.works.index} />
            </p>
            <h2
              className="font-display mt-1 font-extrabold tracking-[-0.01em] text-(--fg-primary)"
              style={{
                fontSize: "clamp(1.9rem, 3.6vw, 3rem)",
                lineHeight: 1.06
              }}
            >
              <KineticSplitText text={t.works.heading} />
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-(--fg-muted) sm:text-base">
              {t.works.lead}
            </p>
          </div>
        </RevealBlock>

        <RevealBlock delay={0.05} className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold tracking-[0.12em] text-(--fg-primary) uppercase">
              {t.works.videoBandTitle}
            </h3>
            <a
              href="https://youtube.com/@ramli_rpl?si=5tNh2X252d0jlIA8"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play("click")}
              className="gfx-btn-outline inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-mono-tech text-xs font-bold uppercase"
            >
              <ChannelMark channelId="youtube" className="h-4 w-4" />
              <span>{t.works.openYoutube}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {featuredVideo && (
              <div className="liquid-glass hud-frame hud-scan-line rounded-2xl p-4 sm:p-5 lg:col-span-7">
                <motion.div
                  key={featuredVideo.id}
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0.45, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      play("confirm");
                      onPlayVideo(featuredVideo.id, featuredVideo.title);
                    }}
                    aria-label={`${t.works.watchInLightbox}: ${featuredVideo.title}`}
                    className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-(--border-subtle) bg-white/4 text-left"
                  >
                    {/#shorts?\b/i.test(`${featuredVideo.title} ${featuredVideo.description}`) ? (
                      <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(126,200,255,0.16),transparent_72%)] p-2.5">
                        <div className="aspect-9/16 h-full overflow-hidden rounded-xl border border-white/25 shadow-xl">
                          <img
                            src={featuredVideo.thumbnail}
                            alt={featuredVideo.title}
                            width={360}
                            height={640}
                            loading="lazy"
                            className="h-full w-full scale-[1.35] object-cover object-center transition-transform duration-500 group-hover:scale-[1.4]"
                          />
                        </div>
                      </div>
                    ) : (
                      <img
                        src={featuredVideo.thumbnail}
                        alt={featuredVideo.title}
                        width={960}
                        height={540}
                        loading="lazy"
                        className="h-full w-full scale-[1.03] object-cover transition-transform duration-500 group-hover:scale-[1.07]"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-transparent transition-colors group-hover:bg-white/6">
                      <span className="inline-flex min-h-13 items-center gap-2.5 rounded-full bg-[#3b4fc4] px-6 font-display text-xs font-bold tracking-widest text-white uppercase shadow-lg transition-transform group-hover:scale-105">
                        <PlayIcon className="h-4 w-4" />
                        <span>{t.works.watchInLightbox}</span>
                      </span>
                    </div>
                  </button>

                  <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <span className="font-mono-tech text-xs font-semibold text-(--accent-teal)">
                        YouTube · {formatDateCode(featuredVideo.publishedAt)}
                      </span>
                      <h4 className="font-display mt-1 text-lg font-bold text-(--fg-primary) sm:text-xl">
                        {featuredVideo.title}
                      </h4>
                    </div>
                    <a
                      href={featuredVideo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => play("click")}
                      className="gfx-btn-outline inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3.5 font-mono-tech text-xs font-bold"
                    >
                      <span>YouTube</span>
                      <ExternalIcon className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </motion.div>
              </div>
            )}

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="liquid-glass overflow-hidden rounded-2xl">
                <ul className="divide-y divide-(--border-subtle)">
                  {youtubeVideos.slice(0, 5).map((vid, idx) => {
                    const active = idx === featuredVideoIdx;
                    return (
                      <li key={vid.id}>
                        <button
                          type="button"
                          onClick={() => {
                            play("switch");
                            setFeaturedVideoIdx(idx);
                          }}
                          className={`flex min-h-15.5 w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? "bg-(--accent-indigo) text-(--accent-indigo-ink)"
                              : "text-(--fg-primary) hover:bg-(--bg-elevated)"
                          }`}
                        >
                          {/#shorts?\b/i.test(`${vid.title} ${vid.description}`) ? (
                            <span className="flex h-11 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/15 bg-white/6">
                              <span className="aspect-9/16 h-full overflow-hidden rounded-[3px]">
                                <img
                                  src={vid.thumbnail}
                                  alt=""
                                  width={45}
                                  height={80}
                                  loading="lazy"
                                  className="h-full w-full scale-[1.35] object-cover object-center"
                                />
                              </span>
                            </span>
                          ) : (
                            <img
                              src={vid.thumbnail}
                              alt=""
                              width={80}
                              height={45}
                              loading="lazy"
                              className="h-11 w-20 shrink-0 rounded-lg border border-white/15 object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <span
                              className={`font-mono-tech block text-[10px] ${
                                active ? "opacity-80" : "text-(--fg-muted)"
                              }`}
                            >
                              {formatDateCode(vid.publishedAt)}
                            </span>
                            <span className="block truncate text-xs font-semibold sm:text-sm">
                              {vid.title}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {socialHighlights.map((item) => (
                  <article
                    key={item.id}
                    className="liquid-glass gfx-shimmer-card flex flex-col justify-between rounded-2xl p-4 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                        <span className="rounded-md bg-(--accent-blush-bg) px-2 py-0.5 font-bold text-(--fg-primary)">
                          {item.platform === "instagram" ? "Instagram" : "TikTok"}
                        </span>
                        <span className="text-(--accent-teal)">{item.tool}</span>
                      </div>
                      <h4 className="font-display mt-2.5 text-base font-bold text-(--fg-primary)">
                        {item.title[locale]}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-(--fg-muted)">
                        {item.summary[locale]}
                      </p>
                    </div>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => play("click")}
                      className="gfx-btn-outline mt-4 inline-flex min-h-11 items-center justify-between rounded-xl px-3.5 font-mono-tech text-xs font-bold uppercase"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ChannelMark channelId={item.platform} className="h-4 w-4" />
                        <span>{item.handle}</span>
                      </span>
                      <ExternalIcon className="h-3.5 w-3.5" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </RevealBlock>

        <RevealBlock delay={0.1} className="mt-12 grid grid-cols-1 gap-8 border-t border-(--border-subtle) pt-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold tracking-[0.12em] text-(--fg-primary) uppercase">
                {t.works.literatureBandTitle}
              </h3>
              <a
                href="https://www.wattpad.com/user/L1levy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play("click")}
                className="font-mono-tech inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-(--accent-teal) underline underline-offset-4"
              >
                <span>L1levy</span>
                <ExternalIcon className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="space-y-4">
              {wattpadWorks.map((work) => (
                <TiltCard key={work.id}>
                  <article className="liquid-glass hud-frame gfx-shimmer-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row">
                    <img
                      src={work.cover}
                      alt={work.title}
                      width={144}
                      height={224}
                      loading="lazy"
                      className="h-44 w-28 shrink-0 self-start rounded-xl border border-(--border-subtle) object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
                          <span className="rounded-full bg-(--accent-blush-bg) px-2.5 py-0.5 font-bold text-(--fg-primary)">
                            Novel
                          </span>
                          <span className="font-semibold text-(--accent-teal)">{work.edition}</span>
                          {typeof work.parts === "number" && work.parts > 0 && (
                            <span className="text-(--fg-muted)">
                              {work.parts} {t.works.wattpadParts}
                            </span>
                          )}
                          {typeof work.reads === "number" && work.reads > 0 && (
                            <span className="text-(--fg-muted)">
                              {work.reads.toLocaleString()} {t.works.wattpadReads}
                            </span>
                          )}
                        </div>
                        <h4 className="font-display mt-1.5 text-lg font-bold leading-snug text-(--fg-primary)">
                          {work.title}
                        </h4>
                        <p className="mt-2 text-xs leading-relaxed text-(--fg-muted) sm:text-sm">
                          {work.summary[locale]}
                        </p>
                      </div>

                      <div className="mt-4">
                        <a
                          href={work.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => play("confirm")}
                          className="gfx-btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-display text-xs font-bold tracking-wider uppercase"
                        >
                          <span>{t.works.readOnWattpad}</span>
                          <ExternalIcon className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </article>
                </TiltCard>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold tracking-[0.12em] text-(--fg-primary) uppercase">
                  {t.works.bloggerBandTitle}
                </h3>
                <p className="font-mono-tech text-xs text-(--fg-muted)">
                  {t.works.postsCountLabel}: {bloggerPosts.length}
                </p>
              </div>
              <a
                href="https://muhamadramlikw.blogspot.com/?m=1"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play("click")}
                className="gfx-btn-outline inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-mono-tech text-xs font-bold uppercase"
              >
                <ChannelMark channelId="blogger" className="h-4 w-4" />
                <span>{t.works.openBlogger}</span>
              </a>
            </div>

            <div className="liquid-glass hud-frame overflow-hidden rounded-2xl">
              <ul className="divide-y divide-(--border-subtle)">
                {bloggerPosts.map((post) => (
                  <li
                    key={post.id}
                    className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-white/6 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-(--fg-muted)">
                        <span className="font-semibold text-(--accent-teal)">
                          {locale === "id" ? "Artikel" : "Article"}
                        </span>
                        <span>{formatDateCode(post.publishedAt)}</span>
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-(--fg-primary) sm:text-base">
                        {post.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs text-(--fg-muted)">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openBloggerPost(post)}
                        className="gfx-btn-outline min-h-11 rounded-xl px-3.5 font-mono-tech text-xs font-bold uppercase"
                      >
                        {t.works.readSummary}
                      </button>
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.works.openBlogger}: ${post.title}`}
                        onClick={() => play("click")}
                        className="gfx-btn-outline inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl"
                      >
                        <ExternalIcon className="h-4 w-4" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
