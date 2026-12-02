"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";
import { BsArrowUpRight } from "react-icons/bs";
import { useGetCareersQuery } from "@/store/careerApi";
import type { ICareer } from "@/store/careerApi";

const HR_EMAIL = "careers@yourcompany.com"; // change to your hiring email
const HR_PHONE = ""; // e.g. "+919876543210". Leave empty to hide the Call button

/* ---------- Posted date (safe for prerendering) ---------- */

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC", // same output on server and browser
      });
};

const relative = (iso: string) => {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return "";
  const days = Math.floor((Date.now() - time) / 86400000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days < 30) return `Posted ${days} days ago`;
  return `Posted ${formatDate(iso)}`;
};

const PostedAgo = ({ date }: { date: string }) => {
  // First render shows a fixed date; "x days ago" is set after load in the browser
  const initial = formatDate(date);
  const [text, setText] = useState(initial ? `Posted ${initial}` : "");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(relative(date));
  }, [date]);

  return <>{text}</>;
};

/* ---------- Mail link ---------- */

const emailLink = (job: ICareer) =>
  `mailto:${HR_EMAIL}?subject=${encodeURIComponent(
    `Application for ${job.jobTitle}`,
  )}&body=${encodeURIComponent(
    `Hi Hiring Team,\n\nPlease find my resume attached for the ${job.jobTitle} role.\n\nThank you,\n`,
  )}`;

/* ---------- Layout shell ---------- */

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="relative isolate overflow-hidden bg-slate-50 px-4 py-20 sm:px-8"
  >
    {/* Background: soft color glows */}
    <div
      aria-hidden
      className="absolute -top-24 -left-24 -z-10 h-80 w-80 rounded-full bg-amber-200/50 blur-3xl"
    />
    <div
      aria-hidden
      className="absolute -right-24 -bottom-24 -z-10 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl"
    />

    <div className="mx-auto max-w-2xl text-center">
      <p className="inline-flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
        <span className="h-0.5 w-8 rounded-full bg-amber-400" />
        Open positions
        <span className="h-0.5 w-8 rounded-full bg-amber-400" />
      </p>
      <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
        Apply directly by email or send a cover letter. No forms, no extra
        pages.
      </h2>
    </div>

    {children}
  </section>
);

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const CareerSkeleton = () => (
  <Shell busy>
    <div className="mx-auto mt-12 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((n) => (
        <div
          key={n}
          className="flex flex-col overflow-hidden rounded-3xl bg-white/90 p-2 ring-1 ring-slate-200"
        >
          <div className="aspect-16/10 animate-pulse rounded-2xl bg-slate-200" />
          <div className="space-y-3 p-4">
            <Bone className="h-6 w-2/3" />
            <Bone className="h-4 w-1/3" />
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-4/5" />
            <div className="flex gap-2 pt-3">
              <Bone className="h-11 flex-1 rounded-full" />
              <Bone className="h-11 flex-1 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </Shell>
);

/* ---------- Component ---------- */

const Career = () => {
  const { data, isLoading } = useGetCareersQuery();

  // active, not deleted, newest posted first
  const jobs = useMemo(
    () =>
      (data ?? [])
        .filter((j) => j.status === "active" && !j.isDeleted)
        .sort(
          (a, b) =>
            new Date(b.jobPostedDate).getTime() -
            new Date(a.jobPostedDate).getTime(),
        ),
    [data],
  );

  if (isLoading) return <CareerSkeleton />;
  if (jobs.length === 0) return null;

  return (
    <Shell>
      <div className="mx-auto mt-12 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <article
            key={job._id}
            className="group/card flex flex-col overflow-hidden rounded-3xl bg-white/90 p-2 shadow-sm ring-1 ring-slate-200 backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[#0a1f5c]/20"
          >
            {/* Post image */}
            <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-slate-200">
              {job.img && (
                <Image
                  src={job.img}
                  alt={`${job.jobTitle} job post`}
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                  loading="lazy"
                  unoptimized={/^https?:\/\//i.test(job.img)}
                  className="object-cover transition duration-500 group-hover/card:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
              {job.jobType && (
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                  {job.jobType}
                </span>
              )}
              <span className="absolute bottom-3 left-3 text-xs font-medium text-white">
                <PostedAgo date={job.jobPostedDate} />
              </span>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h3 className="text-lg font-semibold text-slate-900">
                {job.jobTitle}
              </h3>
              {job.location && (
                <p className="text-sm font-medium text-indigo-600">
                  {job.location}
                </p>
              )}
              {job.shortDesc && (
                <p className="text-sm leading-relaxed text-slate-600">
                  {job.shortDesc}
                </p>
              )}

              {/* Buttons */}
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <Link
                  href={emailLink(job)}
                  className="group/btn inline-flex h-11 min-w-37.5 flex-1 items-center justify-between gap-3 rounded-full bg-[#0a1f5c] pr-1.5 pl-5 text-sm font-semibold text-white transition outline-none hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                >
                  Apply email
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover/btn:rotate-45 motion-reduce:transition-none">
                    <BsArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>

                {HR_PHONE && (
                  <Link
                    href={`tel:${HR_PHONE}`}
                    className="inline-flex h-11 min-w-30 flex-1 items-center justify-center rounded-full border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0a1f5c] transition outline-none hover:border-[#0a1f5c] hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Call Us
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Shell>
  );
};

export default Career;
