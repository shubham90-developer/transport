"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetIndustriesWeServeQuery } from "@/store/IndustriesWeServeApi";

const ArrowRight = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const ChevronLeft = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="m15 6-6 6 6 6" />
  </svg>
);

const ChevronRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const CARD_WIDTH =
  "w-[72%] shrink-0 snap-start sm:w-[calc((100%-24px)/2)] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)] xl:w-[calc((100%-120px)/6)]";

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const IndustriesSkeleton = () => (
  <section
    aria-busy="true"
    aria-label="Loading"
    className="w-full bg-slate-50 py-16 sm:py-20"
  >
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
        <div className="w-full max-w-xl space-y-3">
          <Bone className="h-4 w-40" />
          <Bone className="h-8 w-full" />
          <Bone className="h-8 w-2/3" />
          <Bone className="mt-4 h-4 w-full max-w-md" />
          <Bone className="h-4 w-3/4 max-w-md" />
        </div>
        <div className="w-full space-y-2 lg:w-[34%] lg:pl-10">
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-full" />
          <Bone className="h-4 w-2/3" />
        </div>
      </div>
      <div className="mt-14 flex gap-6 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={CARD_WIDTH}>
            <div className="aspect-7/8 animate-pulse rounded-2xl bg-slate-200" />
            <Bone className="mt-4 h-3 w-full" />
            <Bone className="mt-2 h-3 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  </section>
);

const IndustriesWeServe = () => {
  const { data, isLoading } = useGetIndustriesWeServeQuery();

  // single document: first one that has industries
  const doc = useMemo(
    () => data?.find((d) => (d.industries ?? []).length > 0) ?? data?.[0],
    [data],
  );
  const industries = useMemo(
    () => (doc?.industries ?? []).filter((i) => i?.title),
    [doc],
  );
  const count = industries.length;

  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const getStep = useCallback(() => {
    const track = trackRef.current;
    const first = track?.firstElementChild as HTMLElement | null;
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0");
    return first.offsetWidth + gap;
  }, []);

  const handleScroll = useCallback(() => {
    const track = trackRef.current;
    const step = getStep();
    if (!track || !step || count === 0) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 4) {
      setActive(count - 1);
      return;
    }
    setActive(Math.round(track.scrollLeft / step));
  }, [getStep, count]);

  // re-runs when the cards appear (after loading) or the count changes
  useEffect(() => {
    handleScroll();
    window.addEventListener("resize", handleScroll);
    return () => window.removeEventListener("resize", handleScroll);
  }, [handleScroll]);

  const scrollToIndex = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: index * getStep(), behavior: "smooth" });
  };

  const scrollByStep = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * getStep(), behavior: "smooth" });
  };

  if (isLoading) return <IndustriesSkeleton />;
  if (!doc || count === 0) return null;

  return (
    <section className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
          <div className="max-w-xl">
            {doc.title && (
              <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
                {doc.title}
              </p>
            )}
            {doc.subtitle && (
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
                {doc.subtitle}
              </h2>
            )}
            {doc.shortdesc && (
              <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
                {doc.shortdesc}
              </p>
            )}
          </div>

          {doc.titleDesc && (
            <div className="lg:w-[34%] lg:border-l lg:border-slate-300 lg:pl-10">
              <p className="text-sm leading-relaxed text-slate-600">
                {doc.titleDesc}
              </p>
            </div>
          )}
        </div>

        {/* Carousel */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {industries.map((item, i) => (
            <article key={`${item.title}-${i}`} className={CARD_WIDTH}>
              <Link
                href="#"
                className="group relative block aspect-7/8 overflow-hidden rounded-2xl bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
              >
                {item.img && (
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, (min-width: 640px) 48vw, 72vw"
                    unoptimized={/^https?:\/\//i.test(item.img)}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/90 via-slate-900/20 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-4">
                  <div className="flex items-center gap-2 text-[10px] font-semibold text-white">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span className="h-px w-6 bg-white/70" />
                  </div>
                  <div className="mt-2 flex items-end justify-between gap-3">
                    <h3 className="text-sm leading-snug font-semibold text-white">
                      {item.title}
                    </h3>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/80 text-white transition-colors group-hover:bg-white group-hover:text-slate-800">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>

              {item.subTitle && (
                <p className="mt-4 text-xs leading-relaxed text-slate-500">
                  {item.subTitle}
                </p>
              )}
            </article>
          ))}
        </div>

        {/* Controls */}
        <div className="mt-10 flex items-center gap-4">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label="Previous industries"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-800 shadow-md transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
          >
            <ChevronLeft />
          </button>

          <div className="flex items-center gap-2">
            {industries.map((item, i) => (
              <button
                key={`${item.title}-${i}`}
                type="button"
                onClick={() => scrollToIndex(i)}
                aria-label={`Go to ${item.title}`}
                aria-current={i === active}
                className={`h-2 w-2 rounded-full transition-all ${
                  i === active
                    ? "bg-slate-800"
                    : "bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label="Next industries"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-800 shadow-md transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
};

export default IndustriesWeServe;
