"use client";

import React from "react";
import Link from "next/link";
import { BsArrowUpRight } from "react-icons/bs";
import { useGetAboutUsQuery } from "@/store/aboutUsApi";

const CTA = { text: "Talk to Us", href: "/contact" }; // API has no CTA fields

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="w-full px-4 py-2 sm:px-6 sm:py-8 lg:px-8"
  >
    <div className="mx-auto grid max-w-screen-2xl gap-4 lg:grid-cols-2 lg:gap-5">
      {children}
    </div>
  </section>
);

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const AboutUsSkeleton = () => (
  <Shell busy>
    <div className="min-h-65 animate-pulse rounded-3xl bg-slate-200 sm:min-h-80" />
    <div className="flex flex-col justify-between rounded-3xl bg-linear-to-br from-blue-50 via-white to-white p-6 sm:p-8 lg:p-10">
      <div className="space-y-3">
        <Bone className="h-4 w-28" />
        <Bone className="h-8 w-full max-w-md" />
        <Bone className="h-8 w-3/4 max-w-sm" />
        <Bone className="mt-4 h-4 w-full max-w-xl" />
        <Bone className="h-4 w-5/6 max-w-xl" />
        <Bone className="h-4 w-2/3 max-w-xl" />
      </div>
      <div className="mt-8 space-y-6">
        <div className="flex gap-2">
          {[0, 1, 2].map((n) => (
            <Bone key={n} className="h-7 w-24 rounded-full" />
          ))}
        </div>
        <Bone className="h-12 w-44 rounded-full" />
      </div>
    </div>
  </Shell>
);

const AboutUs = () => {
  const { data, isLoading } = useGetAboutUsQuery();

  // single document: first one that is not soft-deleted
  const about = data?.find((d) => !d.isDeleted);

  if (isLoading) return <AboutUsSkeleton />;
  if (!about) return null;

  const chips = (about.values ?? []).filter((v) => v?.title);

  return (
    <Shell>
      {/* Image: same height as the intro card on desktop */}
      <div className="relative min-h-65 overflow-hidden rounded-3xl bg-slate-100 sm:min-h-80">
        {about.img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={about.img}
            alt={about.imgOverTitle || about.title || ""}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-fill"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-[#071a4d]/85 via-[#071a4d]/20 to-transparent" />
        {about.imgOverTitle && (
          <p className="absolute inset-x-6 bottom-6 max-w-xs text-xl leading-snug font-bold text-white sm:inset-x-8 sm:bottom-8 sm:text-2xl">
            {about.imgOverTitle}
          </p>
        )}
      </div>

      {/* Intro */}
      <div className="flex flex-col justify-between rounded-3xl bg-linear-to-br from-blue-50 via-white to-white p-6 ring-slate-900/5 sm:p-8 lg:p-10">
        <div>
          {about.title && (
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              {about.title}
            </p>
          )}
          {about.subTitle && (
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {about.subTitle}
            </h2>
          )}
          {about.shortDesc && (
            <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
              {about.shortDesc}
            </p>
          )}
        </div>

        <div className="mt-8">
          {chips.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {chips.map((c, i) => (
                <li
                  key={`${c.title}-${i}`}
                  className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100"
                >
                  {c.title}
                </li>
              ))}
            </ul>
          )}
          <Link
            href={CTA.href}
            className="group mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pr-2 pl-7 text-sm font-semibold text-white transition outline-none hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            {CTA.text}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none">
              <BsArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </Shell>
  );
};

export default AboutUs;
