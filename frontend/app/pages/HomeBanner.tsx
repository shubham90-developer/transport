"use client";

import { useGetHomeBannerQuery } from "@/store/homeBannerApi";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { FiArrowRight, FiPause, FiPlay, FiShield } from "react-icons/fi";

const AUTOPLAY_MS = 6000;
const STRIP_REM = 7; // collapsed side strip width on desktop (rem)
const CTA_HREF = "/services"; // API has no link field

/* ----------------------------- Skeleton ----------------------------- */

const Bone = ({ className = "" }: { className?: string }) => (
  <div
    className={`animate-pulse rounded-md bg-[#0a1f52]/10 lg:bg-white/15 ${className}`}
  />
);

const BannerSkeleton = () => (
  <section
    aria-busy="true"
    aria-label="Loading"
    className="relative h-170 w-full overflow-hidden bg-linear-to-b from-[#cfe4ff] via-[#e3f0ff] to-white sm:h-180 lg:h-[calc(100svh-4.5rem)] lg:max-h-205 lg:min-h-160 lg:bg-none lg:bg-[#0a1f52]"
  >
    <div className="absolute inset-x-0 bottom-0 h-[50%] animate-pulse bg-[#0a1f52]/5 sm:h-[52%] lg:inset-0 lg:h-full lg:bg-white/5" />
    <div className="absolute inset-y-0 left-0 flex w-full flex-col justify-start px-5 pt-6 sm:px-10 sm:pt-10 lg:justify-center lg:px-16 xl:px-20">
      <div className="w-full max-w-3xl space-y-4">
        <Bone className="h-8 w-64 rounded-full lg:h-4 lg:w-72" />
        <div className="space-y-3">
          <Bone className="h-9 w-4/5 lg:h-12" />
          <Bone className="h-9 w-3/5 lg:h-12" />
          <Bone className="h-9 w-4/6 lg:h-12" />
        </div>
        <Bone className="h-4 w-full max-w-md" />
        <Bone className="h-4 w-5/6 max-w-md" />
        <Bone className="h-12 w-52 rounded-full lg:rounded-sm" />
        <div className="hidden max-w-lg grid-cols-3 gap-6 pt-6 lg:grid">
          {[0, 1, 2].map((n) => (
            <div key={n} className="space-y-2">
              <Bone className="h-7 w-20" />
              <Bone className="h-4 w-24" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

/* ----------------------------- Component ----------------------------- */

const HomeBanner = () => {
  const { data, isLoading } = useGetHomeBannerQuery({ status: "active" });

  // only active banners, in admin order
  const slides = useMemo(
    () =>
      (data ?? [])
        .filter((b) => b.status === "active")
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [data],
  );

  const count = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const current = active < count ? active : 0;
  const running = count > 1 && !paused && !userPaused;
  const goTo = (i: number) => count && setActive(((i % count) + count) % count);

  // autoslide (restarts after every slide change)
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(
      () => setActive((current + 1) % count),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(id);
  }, [current, running, count]);

  if (isLoading) return <BannerSkeleton />;
  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured services"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goTo(current + 1);
        if (e.key === "ArrowLeft") goTo(current - 1);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={
        {
          "--bw": `calc(100vw - ${(count - 1) * STRIP_REM}rem)`,
        } as React.CSSProperties
      }
      className="relative h-170 w-full overflow-hidden bg-linear-to-b from-[#cfe4ff] via-[#e3f0ff] to-white text-[#0a1f52] sm:h-180 lg:flex lg:h-[calc(100svh-4.5rem)] lg:max-h-205 lg:min-h-160 lg:bg-none lg:bg-[#0a1f52] lg:text-white"
    >
      <style>{`@keyframes banner-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}`}</style>

      {slides.map((s, i) => {
        const isActive = i === current;
        const Heading = i === 0 ? "h1" : "h2";
        const label = s.subTitle || s.eyebrow || s.title?.line1;
        const lines = [
          { text: s.title?.line1 },
          { text: s.title?.highlight || s.highlight, accent: true },
          { text: s.title?.line2 },
        ].filter((l) => l.text);

        return (
          <div
            key={s._id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className={`absolute inset-0 overflow-hidden transition-[opacity,visibility,flex] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none lg:relative lg:inset-auto ${
              isActive
                ? "visible z-10 opacity-100 lg:flex-[1_1_0%]"
                : "pointer-events-none invisible z-0 opacity-0 lg:pointer-events-auto lg:visible lg:flex-[0_0_7rem] lg:opacity-100"
            }`}
          >
            {/* Photo / video */}
            <div className="absolute inset-x-0 bottom-0 h-[50%] mask-[linear-gradient(to_bottom,transparent,black_24%)] sm:h-[52%] lg:inset-0 lg:h-full lg:mask-none">
              {s.bgVideo && isActive ? (
                <video
                  src={s.bgVideo}
                  poster={s.bgImage}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : s.bgImage ? (
                <Image
                  src={s.bgImage}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  unoptimized={/^https?:\/\//i.test(s.bgImage)}
                  className={`object-cover transition-transform duration-1400 ease-out motion-reduce:transition-none ${
                    isActive ? "scale-100" : "scale-110"
                  }`}
                />
              ) : null}
            </div>

            {/* Overlays */}
            <div className="absolute inset-0 hidden lg:block lg:bg-linear-to-r lg:from-black/95 lg:via-[#0a1f52]/55 lg:to-transparent" />
            <div
              className={`absolute inset-0 bg-black/65 transition-opacity duration-700 ${
                isActive ? "opacity-0" : "opacity-100"
              }`}
            />

            {/* Collapsed strip (desktop) */}
            {!isActive && (
              <>
                <div className="absolute inset-0 hidden flex-col items-center justify-between py-9 lg:flex">
                  <span className="flex flex-col items-center gap-2 text-sm text-white">
                    {String(i + 1).padStart(2, "0")}
                    <span className="h-px w-7 bg-white/40" />
                  </span>
                  <span className="rotate-180 text-sm tracking-wide text-white/90 [writing-mode:vertical-rl]">
                    {label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show slide ${i + 1}: ${label}`}
                  className="absolute inset-0 z-20 hidden cursor-pointer transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white lg:block"
                />
              </>
            )}

            {/* Content */}
            <div className="absolute inset-y-0 left-0 flex w-full flex-col justify-start px-5 pt-6 sm:px-10 sm:pt-10 lg:w-(--bw) lg:justify-center lg:px-16 lg:pt-0 xl:px-20">
              <div
                className={`max-w-3xl transition-[opacity,transform,visibility] duration-700 motion-reduce:transition-none ${
                  isActive
                    ? "visible translate-y-0 opacity-100 delay-300"
                    : "invisible translate-y-6 opacity-0"
                }`}
              >
                {s.eyebrow && (
                  <p className="inline-flex items-center gap-2.5 rounded-full bg-white px-3.5 py-2 text-[13px] leading-tight font-semibold text-[#0a1f52] shadow-sm shadow-blue-900/10 sm:text-sm lg:gap-4 lg:rounded-none lg:bg-transparent lg:p-0 lg:text-xs lg:font-medium lg:tracking-[0.22em] lg:text-[#a5d8ff] lg:uppercase lg:shadow-none">
                    <FiShield
                      size={20}
                      className="shrink-0 text-[#0b3fc7] lg:hidden"
                    />
                    <span className="hidden h-px w-8 bg-[#7cc8ff] lg:block" />
                    {s.eyebrow}
                  </p>
                )}

                <Heading className="mt-5 text-[1.75rem] leading-[1.15] font-bold tracking-tight sm:text-4xl lg:mt-4 lg:leading-[1.08] lg:font-semibold xl:text-5xl">
                  {lines.map((l, idx) => (
                    <span
                      key={idx}
                      className={`block ${
                        l.accent ? "text-[#0b3fc7] lg:text-[#7cc8ff]" : ""
                      }`}
                    >
                      {l.text}
                    </span>
                  ))}
                </Heading>

                {s.shortDesc && (
                  <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-[#0a1f52]/80 sm:max-w-md sm:text-lg lg:mt-5 lg:text-white/85">
                    {s.shortDesc}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-4 lg:gap-x-6">
                  {s.cta && (
                    <Link
                      href={CTA_HREF}
                      className="inline-flex items-center gap-2.5 rounded-full border border-transparent bg-amber-400 px-5 py-3 text-sm font-semibold text-nowrap text-slate-900 shadow-lg shadow-amber-400/30 transition-all hover:-translate-y-0.5 hover:bg-amber-300 lg:gap-3 lg:rounded-sm lg:border-white/70 lg:bg-transparent lg:px-6 lg:py-3.5 lg:text-xs lg:tracking-[0.12em] lg:text-white lg:uppercase lg:shadow-none lg:hover:translate-y-0 lg:hover:bg-white lg:hover:text-[#0a1f52]"
                    >
                      {s.cta}
                      <FiArrowRight size={16} />
                    </Link>
                  )}

                  {count > 1 && (
                    <button
                      type="button"
                      onClick={() => setUserPaused((v) => !v)}
                      aria-label={
                        userPaused ? "Play slideshow" : "Pause slideshow"
                      }
                      className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0b3fc7] text-[#0b3fc7] transition-colors hover:bg-[#0b3fc7] hover:text-white lg:hidden"
                    >
                      {userPaused ? (
                        <FiPlay size={16} className="ml-0.5" />
                      ) : (
                        <FiPause size={16} />
                      )}
                    </button>
                  )}

                  {s.ctaNote && (
                    <p className="hidden max-w-64 border-l border-white/25 pl-5 text-sm leading-relaxed text-white/75 lg:block">
                      {s.ctaNote}
                    </p>
                  )}
                </div>

                {s.stats?.length > 0 && (
                  <dl
                    className="mt-10 hidden max-w-lg divide-x divide-white/20 lg:grid"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(s.stats.length, 4)}, minmax(0, 1fr))`,
                    }}
                  >
                    {s.stats.map((st, idx) => (
                      <div key={idx} className={idx === 0 ? "pr-5" : "px-5"}>
                        <dd className="text-2xl font-semibold tracking-tight">
                          {st.value}
                        </dd>
                        <dt className="mt-1 text-sm text-white/75">
                          {st.label}
                        </dt>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>

            {/* Progress bar */}
            {isActive && running && (
              <span className="absolute inset-x-0 bottom-0 z-10 h-0.5 bg-[#0a1f52]/10 lg:bg-white/15">
                <span
                  key={`bar-${current}`}
                  className="block h-full origin-left bg-[#0b3fc7] lg:bg-[#7cc8ff]"
                  style={{
                    animation: `banner-progress ${AUTOPLAY_MS}ms linear forwards`,
                  }}
                />
              </span>
            )}
          </div>
        );
      })}

      {/* Dots (mobile + tablet) */}
      {count > 1 && (
        <div className="absolute bottom-4 left-3 z-20 flex items-center sm:left-8 lg:hidden">
          {slides.map((s, i) => (
            <button
              key={s._id}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === current}
              className="flex h-10 items-center px-1.5"
            >
              <span
                className={`block h-1.5 rounded-full shadow-sm transition-all duration-500 ${
                  i === current ? "w-8 bg-[#0b3fc7]" : "w-2.5 bg-white/80"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default HomeBanner;
