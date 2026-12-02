"use client";

import { useGetSlidingTextQuery } from "@/store/slidingTextApi";
import React, { useMemo } from "react";

type Locale = "en" | "ar";

/* ---------- Read the text out of the API response ----------
   Works with: [{ text: { en, ar } }], [{ en, ar }], [{ text: "..." }],
   or one document holding a list ({ values | texts | items: [...] }).
   Adjust the keys below if your slidingText API uses other names. */
/* eslint-disable @typescript-eslint/no-explicit-any */
const pick = (v: any, locale: Locale): string => {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (typeof v === "object") return v[locale] || v.en || v.ar || "";
  return "";
};

const extractTexts = (data: unknown, locale: Locale): string[] => {
  const items: any[] = Array.isArray(data) ? data : data ? [data] : [];

  return items
    .filter((it) => !it?.isDeleted)
    .flatMap((it) => {
      const nested = it?.values ?? it?.texts ?? it?.items;
      if (Array.isArray(nested))
        return nested.map((n) => pick(n?.text ?? n?.title ?? n, locale));
      return [pick(it?.text ?? it?.title ?? it?.name ?? it, locale)];
    })
    .map((t) => t.trim())
    .filter(Boolean);
};
/* eslint-enable @typescript-eslint/no-explicit-any */

// Self-contained animation: no global CSS needed
const MARQUEE_CSS = `
.st-track {
  display: flex;
  flex-shrink: 0;
  min-width: 100%;
  will-change: transform;
  backface-visibility: hidden;
  transform: translate3d(0, 0, 0);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-duration: 200s;
}
.st-left  { animation-name: st-left; }
.st-right { animation-name: st-right; }
@keyframes st-left {
  from { transform: translate3d(0, 0, 0); }
  to   { transform: translate3d(-100%, 0, 0); }
}
@keyframes st-right {
  from { transform: translate3d(-100%, 0, 0); }
  to   { transform: translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  .st-track { animation: none; }
}
`;

type StripProps = {
  text: string;
  outline?: boolean;
  direction?: "left" | "right";
};

const Strip = ({ text, outline = false, direction = "left" }: StripProps) => (
  // dir="ltr" keeps the marquee animation direction the same in Arabic
  <div dir="ltr" className="flex overflow-hidden select-none">
    {[0, 1].map((copy) => (
      <div
        key={copy}
        aria-hidden={copy === 1}
        className={`st-track ${direction === "left" ? "st-left" : "st-right"}`}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center gap-8 pr-8 text-6xl leading-tight font-black whitespace-nowrap uppercase sm:text-8xl"
          >
            <span
              className={
                outline
                  ? `text-transparent ${
                      i % 2
                        ? "[-webkit-text-stroke:2px_#C8A15B]"
                        : "[-webkit-text-stroke:2px_#0174ad]"
                    }`
                  : "bg-linear-to-r from-[#0174ad] via-[#C8A15B] via-25% to-[#C8A15B] bg-clip-text text-transparent"
              }
            >
              {text}
            </span>
            <span
              className={`size-3 rounded-full ${
                outline && i % 2 ? "bg-[#0174ad]" : "bg-[#C8A15B]"
              }`}
            />
          </span>
        ))}
      </div>
    ))}
  </div>
);

const SlidingTextSkeleton = () => (
  <section aria-busy="true" aria-label="Loading" className="space-y-4 py-10">
    <div className="h-16 w-full animate-pulse bg-slate-200 sm:h-24" />
    <div className="h-16 w-full animate-pulse bg-slate-100 sm:h-24" />
  </section>
);

type SlidingTextProps = {
  /** Current site language. Replace with your locale hook if you use one. */
  locale?: Locale;
};

const SlidingText = ({ locale = "en" }: SlidingTextProps) => {
  const { data, isLoading } = useGetSlidingTextQuery();

  const text = useMemo(
    () => extractTexts(data, locale).join(" · "),
    [data, locale],
  );

  if (isLoading) return <SlidingTextSkeleton />;
  if (!text) return null;

  return (
    <section className="py-10">
      <style>{MARQUEE_CSS}</style>
      <Strip text={text} direction="left" />
      <Strip text={text} direction="right" outline />
    </section>
  );
};

export default SlidingText;
