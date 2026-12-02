"use client";

import { useGetAboutUsQuery } from "@/store/aboutUsApi";
import React from "react";

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20"
  >
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      {children}
    </div>
  </section>
);

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const CompanyOverviewSkeleton = () => (
  <Shell busy>
    <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
      <div className="w-full max-w-xl space-y-3">
        <Bone className="h-4 w-36" />
        <Bone className="h-8 w-full" />
        <Bone className="h-8 w-2/3" />
        <Bone className="mt-4 h-4 w-full max-w-md" />
        <Bone className="h-4 w-3/4 max-w-md" />
      </div>
      <div className="space-y-2 lg:w-[28%] lg:pl-10">
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-2/3" />
      </div>
    </div>
    <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((n) => (
        <div
          key={n}
          className="rounded-xl border border-slate-200 bg-white p-8"
        >
          <Bone className="h-12 w-16" />
          <Bone className="mt-6 h-px w-8" />
          <Bone className="mt-6 h-6 w-3/4" />
          <div className="mt-5 space-y-2">
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  </Shell>
);

const CompanyOverview = () => {
  const { data, isLoading } = useGetAboutUsQuery();

  // single document: first one that is not soft-deleted
  const about = data?.find((d) => !d.isDeleted);

  if (isLoading) return <CompanyOverviewSkeleton />;
  if (!about) return null;

  const cards = (about.overviewValues ?? []).filter(
    (c) => c?.title || c?.shortDesc,
  );

  return (
    <Shell>
      {/* Header */}
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
        <div className="max-w-xl">
          {about.overviewTitle && (
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              {about.overviewTitle}
            </p>
          )}
          {about.overviewSubTitle && (
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {about.overviewSubTitle}
            </h2>
          )}
          {about.overviewShortDesc && (
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
              {about.overviewShortDesc}
            </p>
          )}
        </div>

        {about.overviewDesc && (
          <div className="lg:w-[28%] lg:border-l lg:border-slate-300 lg:pl-10">
            <p className="text-xs leading-relaxed text-slate-500">
              {about.overviewDesc}
            </p>
          </div>
        )}
      </div>

      {/* Cards */}
      {cards.length > 0 && (
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card, i) => (
            <article
              key={`${card.title}-${i}`}
              className={`group rounded-xl border border-slate-200 p-8 transition-colors duration-300 hover:bg-slate-100 ${
                i === 0 ? "bg-slate-100" : "bg-white"
              }`}
            >
              <span className="block text-5xl font-light text-slate-300 transition-colors group-hover:text-slate-400">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="mt-6 block h-px w-8 bg-slate-300 transition-all duration-300 group-hover:w-12 group-hover:bg-slate-800" />
              <h3 className="mt-6 text-xl font-medium text-slate-900">
                {card.title}
              </h3>
              <p className="mt-5 text-xs leading-relaxed text-slate-500">
                {card.shortDesc}
              </p>
            </article>
          ))}
        </div>
      )}
    </Shell>
  );
};

export default CompanyOverview;
