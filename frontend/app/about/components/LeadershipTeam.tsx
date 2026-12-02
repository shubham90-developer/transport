"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { useGetTeamQuery } from "@/store/ourTeamApi";

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="w-full bg-white py-16 text-slate-800 sm:py-20"
  >
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      {/* Header */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <div className="max-w-xl">
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-amber-400" />
            Leadership Team
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            Experienced Leadership, Driving Excellence and Growth
          </h2>
        </div>

        <p className="max-w-md text-sm leading-relaxed text-slate-600 lg:border-l lg:border-slate-300 lg:pl-10">
          Our leadership team brings together experience, expertise, and a
          shared vision to deliver reliable transportation solutions. With a
          strong commitment to operational excellence, customer satisfaction,
          and continuous growth, they guide our organization towards a
          successful future.
        </p>
      </div>

      {children}
    </div>
  </section>
);

const TeamSkeleton = () => (
  <Shell busy>
    <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((n) => (
        <div
          key={n}
          className="relative aspect-4/5 animate-pulse overflow-hidden rounded-2xl bg-slate-200"
        >
          <div className="absolute inset-x-0 bottom-0 space-y-2 p-5">
            <div className="h-px w-6 bg-slate-300" />
            <div className="h-5 w-32 rounded bg-slate-300" />
            <div className="h-3 w-24 rounded bg-slate-300" />
          </div>
        </div>
      ))}
    </div>
  </Shell>
);

const LeadershipTeam = () => {
  const { data, isLoading } = useGetTeamQuery();

  // only active, non-deleted members
  const team = useMemo(
    () => (data ?? []).filter((m) => m.status === "active" && !m.isDeleted),
    [data],
  );

  if (isLoading) return <TeamSkeleton />;
  if (team.length === 0) return null;

  return (
    <Shell>
      {/* Team grid */}
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {team.map((m) => (
          <article key={m._id} className="group">
            <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-slate-200">
              {m.image && (
                <Image
                  src={m.image}
                  alt={`${m.name}, ${m.designation}`}
                  fill
                  sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                  unoptimized={/^https?:\/\//i.test(m.image)}
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              )}

              {/* Gradient for text legibility */}
              <div className="absolute inset-0 bg-linear-to-t from-slate-900/85 via-slate-900/10 to-transparent" />

              {/* Name and designation */}
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className="mb-3 block h-px w-6 bg-white/70 transition-all duration-300 group-hover:w-12" />
                <h3 className="text-lg leading-tight font-semibold">
                  {m.name}
                </h3>
                {m.designation && (
                  <p className="mt-1 text-xs text-white/80">{m.designation}</p>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
};

export default LeadershipTeam;
