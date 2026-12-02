"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BsArrowRight,
  BsChevronLeft,
  BsChevronRight,
  BsShieldCheck,
} from "react-icons/bs";
import { BiSprayCan, BiWrench } from "react-icons/bi";
import { FaBroom, FaBug, FaShieldAlt, FaUser, FaUsers } from "react-icons/fa";
import type { IconType } from "react-icons";
import { useGetServicesQuery, type IService } from "@/store/servicesApi";

// card colors repeat in this order for the API services
const THEMES = [
  {
    card: "bg-gradient-to-br from-blue-50 via-white to-white",
    panel: "bg-gradient-to-l from-blue-200 via-blue-100/60 to-transparent",
    iconWrap: "text-blue-600 shadow-blue-200/70",
    learn:
      "hover:border-blue-300 hover:text-blue-700 focus-visible:ring-blue-500",
    book: "bg-blue-600 shadow-blue-600/25 hover:bg-blue-700 focus-visible:ring-blue-500",
    ring: "hover:ring-blue-200",
  },
  {
    card: "bg-gradient-to-br from-emerald-50 via-white to-white",
    panel:
      "bg-gradient-to-l from-emerald-200 via-emerald-100/60 to-transparent",
    iconWrap: "text-emerald-600 shadow-emerald-200/70",
    learn:
      "hover:border-emerald-300 hover:text-emerald-700 focus-visible:ring-emerald-500",
    book: "bg-emerald-600 shadow-emerald-600/25 hover:bg-emerald-700 focus-visible:ring-emerald-500",
    ring: "hover:ring-emerald-200",
  },
  {
    card: "bg-gradient-to-br from-orange-50 via-white to-white",
    panel: "bg-gradient-to-l from-orange-200 via-orange-100/60 to-transparent",
    iconWrap: "text-orange-500 shadow-orange-200/70",
    learn:
      "hover:border-orange-300 hover:text-orange-700 focus-visible:ring-orange-500",
    book: "bg-orange-500 shadow-orange-500/25 hover:bg-orange-600 focus-visible:ring-orange-500",
    ring: "hover:ring-orange-200",
  },
  {
    card: "bg-gradient-to-br from-purple-50 via-white to-white",
    panel: "bg-gradient-to-l from-purple-200 via-purple-100/60 to-transparent",
    iconWrap: "text-purple-600 shadow-purple-200/70",
    learn:
      "hover:border-purple-300 hover:text-purple-700 focus-visible:ring-purple-500",
    book: "bg-purple-600 shadow-purple-600/25 hover:bg-purple-700 focus-visible:ring-purple-500",
    ring: "hover:ring-purple-200",
  },
];

// same details route as the navbar
const serviceHref = (s: IService) =>
  `/services/${encodeURIComponent(s.title)}/${s._id}`;

// icon names the API may send; add more here as needed
const ICONS: Record<string, IconType> = {
  BsShieldCheck,
  BiSprayCan,
  BiWrench,
  FaBroom,
  FaBug,
  FaShieldAlt,
  FaUser,
  FaUsers,
};

// accepts an icon name ("FaBug") or an image link/path, with no <img> tag
const ServiceIcon = ({ icon }: { icon?: string }) => {
  const value = icon?.trim() ?? "";
  const Icon = ICONS[value];
  if (Icon) return <Icon aria-hidden className="h-5 w-5" />;

  // link or path: use it as a mask, so it takes the card's text color
  if (/^(https?:|data:|\/)|\.(svg|png|webp)$/i.test(value)) {
    const mask = `url(${JSON.stringify(value)}) center / contain no-repeat`;
    return (
      <span
        aria-hidden="true"
        className="h-6 w-6 bg-current"
        style={{ mask, WebkitMask: mask }}
      />
    );
  }

  return <BsShieldCheck aria-hidden className="h-5 w-5" />;
};

// width of one card, shared by real cards and skeletons
const slideBasis =
  "shrink-0 basis-full snap-start sm:basis-[calc(50%-10px)] lg:basis-[calc(33.333%-14px)]";

const ServicesCards = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [pages, setPages] = useState(1);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // show API data only after mount, so server and first client render match
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const { data = [], isLoading, isError } = useGetServicesQuery();
  const services = mounted ? data : [];
  const loading = !mounted || isLoading;
  const count = services.length;

  // distance between the start of one card and the start of the next
  const getStep = useCallback(() => {
    const el = trackRef.current;
    if (!el || !el.children.length) return 1;
    const first = el.children[0] as HTMLElement;
    const second = el.children[1] as HTMLElement | undefined;
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  }, []);

  // sync arrows + dots with the scroll position
  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const step = getStep();
    const max = el.scrollWidth - el.clientWidth;
    const total = Math.max(1, Math.round(max / step) + 1);
    const atEnd = max - el.scrollLeft < 4;
    setPages(total);
    setIndex(
      atEnd ? total - 1 : Math.min(total - 1, Math.round(el.scrollLeft / step)),
    );
    setCanPrev(el.scrollLeft > 4);
    setCanNext(!atEnd);
  }, [getStep]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update, count, loading]); // recalculate when the cards arrive

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(pages - 1, i));
    el.scrollTo({ left: target * getStep(), behavior: "smooth" });
  };

  if (!loading && count === 0) {
    // nothing to show: report a failed request, hide the section if just empty
    return isError ? (
      <p role="alert" className="px-4 py-10 text-center text-sm text-slate-500">
        Unable to load services. Please try again later.
      </p>
    ) : null;
  }

  return (
    <section className="w-full px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-screen-2xl">
        {/* Slider track. py-6/-my-6 stops the hover lift + shadow from being clipped */}
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Our services"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") goTo(index + 1);
            if (e.key === "ArrowLeft") goTo(index - 1);
          }}
          className="-my-6 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth scroll-pl-1 px-1 py-6 outline-none scrollbar-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 motion-reduce:scroll-auto [&::-webkit-scrollbar]:hidden"
        >
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-72 animate-pulse rounded-3xl bg-slate-200 ${slideBasis}`}
                />
              ))
            : services.map((service, i) => {
                const theme = THEMES[i % THEMES.length];
                const image = service.vectorImg || service.img;

                return (
                  <article
                    key={service._id}
                    className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/80 ring-1 ring-slate-900/5 shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(15,23,42,0.25)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${slideBasis} ${theme.card} ${theme.ring}`}
                  >
                    {/* Right-side linear gradient behind the image */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 ${theme.panel}`}
                    />

                    {/* Top: text left, image right */}
                    <div className="relative min-h-50 flex-1 px-6 pb-4 pt-6">
                      <div className="relative z-10 w-[60%]">
                        <span
                          className={`mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white shadow-lg ring-1 ring-slate-900/5 ${theme.iconWrap}`}
                        >
                          <ServiceIcon icon={service.icon} />
                        </span>
                        <h3 className="text-lg font-bold leading-tight tracking-tight text-slate-900">
                          {service.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">
                          {service.shortdesc || service.subtitle}
                        </p>
                      </div>

                      {image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          draggable={false}
                          className="pointer-events-none absolute bottom-0 right-0 h-45 w-[40%] object-contain object-bottom drop-shadow-xl transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        />
                      )}
                    </div>

                    {/* Bottom: two pill buttons, always one row */}
                    <div className="relative flex items-center gap-2.5 px-5 pb-5">
                      <Link
                        href="/contact"
                        className={`inline-flex h-11 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap text-white shadow-lg outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.97] ${theme.book}`}
                      >
                        Enquiry Now
                      </Link>

                      <Link
                        href={serviceHref(service)}
                        className={`group/link inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-4 text-sm font-semibold whitespace-nowrap text-slate-700 backdrop-blur outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 ${theme.learn}`}
                      >
                        Learn More
                        <BsArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover/link:translate-x-1 motion-reduce:transition-none" />
                      </Link>
                    </div>
                  </article>
                );
              })}
        </div>

        {/* Controls: dots left, arrows right */}
        <div className="mt-8 flex items-center justify-between">
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Slides"
          >
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={index === i}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  index === i
                    ? "w-8 bg-[#0b3fc7]"
                    : "w-2.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous services"
              disabled={!canPrev}
              onClick={() => goTo(index - 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm outline-none transition-all hover:border-[#0b3fc7] hover:bg-[#0b3fc7] hover:text-white focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40"
            >
              <BsChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next services"
              disabled={!canNext}
              onClick={() => goTo(index + 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm outline-none transition-all hover:border-[#0b3fc7] hover:bg-[#0b3fc7] hover:text-white focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-40"
            >
              <BsChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesCards;
