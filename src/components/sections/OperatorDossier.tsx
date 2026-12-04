"use client";

import profileData from "@content/profile.json";
import { useLanguage } from "@/i18n/LanguageContext";
import { RevealBlock } from "@/components/motion/MotionPrimitives";
import { CipherDecodeText, KineticSplitText } from "@/components/motion/TextEffects";

export function OperatorDossier() {
  const { locale, t } = useLanguage();

  return (
    <section
      id="about"
      className="section-shell-primary relative border-b border-(--border-subtle) py-16 sm:py-22"
    >
      <div className="mx-auto max-w-345 px-4 sm:px-6 xl:pr-28">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <RevealBlock className="lg:col-span-4">
            <p className="font-mono-tech text-xs font-semibold tracking-[0.18em] text-(--accent-teal)">
              <CipherDecodeText text={t.about.index} />
            </p>
            <h2
              className="font-display mt-1 font-extrabold tracking-[-0.01em] text-(--fg-primary)"
              style={{
                fontSize: "clamp(1.9rem, 3.6vw, 3rem)",
                lineHeight: 1.06
              }}
            >
              <KineticSplitText text={t.about.heading} />
            </h2>

            <div className="liquid-glass hud-frame hud-scan-line relative mt-6 overflow-hidden rounded-2xl p-5">
              <div className="flex items-center gap-4">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                  <svg
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="50" cy="50" r="48" stroke="var(--orbital-stroke)" strokeWidth="1.4" />
                  </svg>
                  <img
                    src={`${profileData.avatars.primary}&s=168`}
                    alt={profileData.fullName}
                    width={84}
                    height={84}
                    loading="lazy"
                    className="h-21 w-21 rounded-full border border-(--border-subtle) object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <span className="font-mono-tech rounded-full bg-(--accent-indigo) px-3 py-0.5 text-[11px] font-bold text-(--accent-indigo-ink)">
                    @{profileData.callsign.toUpperCase()}
                  </span>
                  <h3 className="font-display mt-2 text-lg font-bold leading-tight text-(--fg-primary)">
                    {profileData.fullName}
                  </h3>
                  <p className="font-mono-tech mt-1 text-xs text-(--accent-teal)">
                    {profileData.handle}
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-3 border-t border-(--border-subtle) pt-4 text-xs">
                <div>
                  <dt className="font-mono-tech text-[10px] tracking-[0.14em] text-(--fg-muted)">
                    {t.about.affiliationLabel}
                  </dt>
                  <dd className="mt-0.5 font-medium text-(--fg-primary)">
                    {profileData.affiliation[locale]}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-[10px] tracking-[0.14em] text-(--fg-muted)">
                    {t.about.githubLabel}
                  </dt>
                  <dd className="font-mono-tech mt-0.5 font-semibold text-(--accent-teal)">
                    github.com/{profileData.githubUsername}
                  </dd>
                </div>
              </dl>
            </div>
          </RevealBlock>

          <div className="flex flex-col justify-between gap-6 lg:col-span-8">
            <RevealBlock delay={0.08}>
              <div className="liquid-glass hud-frame rounded-2xl p-6">
                <span className="font-editorial text-lg font-bold italic text-(--accent-blush)">
                  {profileData.callsign}
                </span>
                <p className="mt-2.5 text-base leading-relaxed text-(--fg-body) sm:text-lg">
                  {profileData.bio[locale]}
                </p>
                <p className="mt-4 rounded-xl border border-(--border-subtle) bg-white/4 px-4 py-3 text-sm text-(--fg-muted)">
                  {t.about.directContactHint}
                </p>
              </div>
            </RevealBlock>

            <div>
              <h3 className="font-mono-tech mb-3 text-xs font-bold tracking-[0.16em] text-(--fg-muted) uppercase">
                {t.about.disciplinesHeading}
              </h3>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {profileData.disciplines.map((disc, idx) => (
                  <RevealBlock key={disc.code} delay={0.06 * idx}>
                    <div className="liquid-glass gfx-shimmer-card h-full rounded-2xl p-5 transition-transform duration-200 hover:-translate-y-0.5">
                      <span className="font-mono-tech rounded-md bg-(--accent-teal-soft) px-2 py-0.5 text-[11px] font-bold text-(--accent-teal)">
                        {disc.code}
                      </span>
                      <h4 className="font-display mt-2.5 text-lg font-bold text-(--fg-primary)">
                        {disc.label[locale]}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-(--fg-muted)">
                        {disc.detail[locale]}
                      </p>
                    </div>
                  </RevealBlock>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
