"use client";

import profileData from "@content/profile.json";
import { useLanguage } from "@/i18n/LanguageContext";
import { useUiAudio } from "@/lib/audio";
import { RevealBlock } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";
import {
  ArrowUpIcon,
  ChannelMark,
  ExternalIcon
} from "@/components/icons/TacticalIcons";

interface ChannelFooterProps {
  onSectionJump: () => void;
}

export function ChannelFooter({ onSectionJump }: ChannelFooterProps) {
  const { locale, t } = useLanguage();
  const { play } = useUiAudio();

  return (
    <footer
      id="channels"
      className="section-shell-alt relative pt-16 pb-26 text-(--fg-body) sm:pt-20 lg:pb-10"
    >
      <div className="mx-auto max-w-345 px-4 sm:px-6 xl:pr-28">
        <RevealBlock>
          <div className="flex flex-col justify-between gap-4 border-b border-(--border-subtle) pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-(--accent-teal)">
                <CipherDecodeText text={t.channels.index} />
              </p>
              <h2
                className="font-display mt-1 font-extrabold tracking-[-0.01em] text-(--fg-primary)"
                style={{
                  fontSize: "clamp(1.9rem, 3.4vw, 2.8rem)",
                  lineHeight: 1.06
                }}
              >
                <KineticSplitText text={t.channels.heading} />
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-(--fg-muted)">
                {t.channels.lead}
              </p>
            </div>

            <a
              href="#top"
              onClick={() => {
                play("switch");
                onSectionJump();
              }}
              className="gfx-btn-outline inline-flex min-h-11 items-center gap-2 self-start rounded-xl px-4 font-mono-tech text-xs font-bold tracking-wider uppercase sm:self-auto"
            >
              <ArrowUpIcon />
              <span>{t.channels.backToTop}</span>
            </a>
          </div>
        </RevealBlock>

        <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {profileData.channels.map((channel) => (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => play("click")}
              className="liquid-glass gfx-shimmer-card group flex min-h-26 flex-col justify-between rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-(--accent-indigo)"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2.5 text-(--fg-primary)">
                  <ChannelMark channelId={channel.id} className="h-5 w-5" />
                  <span className="font-display text-base font-bold">
                    {channel.name}
                  </span>
                </span>
                <span className="font-mono-tech rounded-md bg-(--accent-blush-bg) px-2 py-0.5 text-[10px] font-bold text-(--fg-primary)">
                  {channel.code}
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono-tech truncate text-xs font-semibold text-(--fg-primary)">
                    {channel.handle}
                  </p>
                  <p className="mt-0.5 text-xs text-(--fg-muted)">
                    {channel.role[locale]}
                  </p>
                </div>
                <ExternalIcon className="h-4 w-4 shrink-0 text-(--fg-muted) transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-(--accent-indigo)" />
              </div>
            </a>
          ))}
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-(--border-subtle) pt-6 text-xs text-(--fg-muted) sm:flex-row sm:items-center">
          <p>{t.channels.footerNote}</p>
          <p className="font-mono-tech">
            LILEVY // MUHAMAD RAMLI ({new Date().getFullYear()})
          </p>
        </div>
      </div>
    </footer>
  );
}
