"use client";

import React from "react";
import Image from "next/image";
import ThemeBtnOne from "../components/ThemeBtn";
import { FiArrowRight } from "react-icons/fi";
import { useGetBannerQuery } from "@/store/bannerApi";

const ctaClass =
  "rounded-full w-xs bg-amber-400 font-serif font-semibold text-nowrap text-slate-900 shadow-lg shadow-amber-400/30 transition-all hover:-translate-y-0.5 hover:bg-amber-300";

const CTA = { text: "Enquiry Now", url: "/contact" }; // API has no button fields

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="w-full bg-slate-50 px-4 py-2 sm:px-6 sm:py-8 lg:px-8"
  >
    <div className="relative mx-auto flex max-w-screen-2xl flex-col overflow-hidden rounded-xl bg-linear-to-r from-[#0a2656] via-[#0d3070] to-[#12408c] shadow-lg md:min-h-50 md:flex-row md:items-stretch">
      {children}
    </div>
  </section>
);

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/15 ${className}`} />
);

const BannerSkeleton = () => (
  <Shell busy>
    <div className="relative z-20 flex flex-col justify-center gap-3 px-6 pt-8 md:w-[38%] md:py-8 md:pr-4 md:pl-10">
      <Bone className="h-8 w-full max-w-sm" />
      <Bone className="h-8 w-2/3 max-w-xs" />
      <Bone className="h-4 w-3/4 max-w-xs" />
    </div>
    <div className="relative z-20 flex flex-col justify-center gap-4 px-6 py-6 md:w-[30%] md:px-4 md:py-8">
      <Bone className="h-6 w-56" />
      <Bone className="h-6 w-40" />
      <Bone className="h-12 w-48 rounded-full" />
    </div>
    <div className="relative z-0 h-56 w-full animate-pulse bg-white/5 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[72%]" />
  </Shell>
);

const Banner = () => {
  const { data, isLoading } = useGetBannerQuery();

  // single document: first one that is not soft-deleted
  const banner = data?.find((b) => !b.isDeleted);

  if (isLoading) return <BannerSkeleton />;
  if (!banner) return null;

  return (
    <Shell>
      {/* Left: headline */}
      <div className="relative z-20 flex flex-col justify-center gap-2 px-6 pt-8 md:w-[38%] md:py-8 md:pr-4 md:pl-10">
        {banner.title && (
          <h2 className="text-2xl leading-tight font-bold text-white sm:text-3xl">
            {banner.title}
          </h2>
        )}
        {banner.subtitle && (
          <p className="text-sm font-medium text-[#8fb4ff] sm:text-base">
            {banner.subtitle}
          </p>
        )}
      </div>

      {/* Middle: quote CTA (sits on top of the image) */}
      <div className="relative z-20 flex flex-col justify-center gap-4 px-6 py-6 md:w-[30%] md:px-4 md:py-8">
        {banner.quoteTitle && (
          <p className="text-lg leading-snug font-semibold text-white sm:text-xl">
            {banner.quoteTitle}
          </p>
        )}
        <ThemeBtnOne
          text={CTA.text}
          url={CTA.url}
          className={`${ctaClass} px-6 py-3`}
          icon={<FiArrowRight size={18} />}
        />
      </div>

      {/* Image: stacked on mobile, covers middle + right on desktop */}
      <div className="relative z-0 h-56 w-full md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[72%]">
        {banner.img && (
          <Image
            src={banner.img}
            alt={banner.title || ""}
            fill
            sizes="(min-width: 768px) 72vw, 100vw"
            unoptimized={/^https?:\/\//i.test(banner.img)}
            className="object-fill object-right md:object-right"
            priority
          />
        )}

        {/* Desktop: navy fade from the left edge across the middle section */}
        <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-[#0b2b63] via-[#0b2b63]/75 via-35% to-transparent to-75% md:block" />

        {/* Mobile: fade from the top into the text area */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-[#12408c] to-transparent md:hidden" />
      </div>
    </Shell>
  );
};

export default Banner;
