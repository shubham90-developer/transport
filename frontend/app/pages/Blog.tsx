"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGetBlogsQuery } from "@/store/blogApi";

/* ---------- helpers ---------- */
const formatDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

// ~200 words per minute, from the full article text (HTML stripped)
const readTime = (html: string) => {
  const words = (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

const SMALL_BG = ["bg-slate-800", "bg-slate-600"];

/* ---------- icons ---------- */
const ArrowUpRight = ({
  className = "h-3.5 w-3.5",
}: {
  className?: string;
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

const ArrowRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const CircleArrow = ({ light = false }: { light?: boolean }) => (
  <span
    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
      light
        ? "border-white/70 text-white group-hover:bg-white group-hover:text-slate-800"
        : "border-slate-800 text-slate-800 group-hover:bg-slate-800 group-hover:text-white"
    }`}
  >
    <ArrowUpRight />
  </span>
);

/* ---------- layout shell (header + children) ---------- */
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
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-amber-400" />
            Keep In Touch
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            Latest Updates From Our Team
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            The latest news, updates and milestones from across the company.
          </p>
        </div>

        <Link
          href="/blog"
          className="inline-flex w-fit items-center gap-3 rounded-full border border-slate-800 px-6 py-3 text-[11px] font-semibold tracking-[0.15em] text-slate-800 uppercase transition-colors hover:bg-slate-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-800 focus-visible:ring-offset-2"
        >
          View All Insights
          <ArrowRight />
        </Link>
      </div>

      {children}
    </div>
  </section>
);

const BlogSkeleton = () => (
  <Shell busy>
    <div className="mt-10 grid gap-4 lg:grid-cols-[1.08fr_1fr]">
      <div className="min-h-72 animate-pulse rounded-2xl bg-slate-200" />
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-h-47.5 animate-pulse rounded-2xl bg-slate-200" />
          <div className="min-h-47.5 animate-pulse rounded-2xl bg-slate-200" />
        </div>
        <div className="min-h-38 flex-1 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    </div>
  </Shell>
);

/* ---------- component ---------- */
const Blog = () => {
  const { data, isLoading } = useGetBlogsQuery();

  // active, not deleted, newest first
  const blogs = useMemo(
    () =>
      (data ?? [])
        .filter((b) => b.status === "active" && !b.isDeleted)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
    [data],
  );

  if (isLoading) return <BlogSkeleton />;
  if (blogs.length === 0) return null;

  const [featured, ...rest] = blogs;
  const smallCards = rest.slice(0, 2);
  const wide = rest[2];

  return (
    <Shell>
      <div className="mt-10 grid gap-4 lg:grid-cols-[1.08fr_1fr]">
        {/* Left column: featured */}
        <Link
          href={"#"}
          className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white sm:flex-row"
        >
          <div className="relative h-56 w-full bg-slate-200 sm:h-auto sm:min-h-60 sm:w-[48%]">
            {featured.img && (
              <Image
                src={featured.img}
                alt={featured.title}
                fill
                sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 100vw"
                unoptimized={/^https?:\/\//i.test(featured.img)}
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            )}
          </div>

          <div className="flex flex-1 flex-col p-6">
            {featured.badge && (
              <span className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">
                {featured.badge}
              </span>
            )}
            <h3 className="mt-4 text-lg leading-snug font-bold text-slate-900">
              {featured.title}
            </h3>
            {featured.shortDesc && (
              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                {featured.shortDesc}
              </p>
            )}

            <div className="mt-auto flex items-center justify-between pt-8">
              <span className="text-[11px] text-slate-500">
                {formatDate(featured.createdAt)}
                <span className="mx-2">&middot;</span>
                {readTime(featured.desc)}
              </span>
              <CircleArrow />
            </div>
          </div>
        </Link>

        {/* Right column */}
        {(smallCards.length > 0 || wide) && (
          <div className="flex flex-col gap-4">
            {smallCards.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {smallCards.map((card, i) => (
                  <Link
                    key={card._id}
                    href={"#"}
                    className={`group flex min-h-47.5 flex-col rounded-2xl p-5 text-white ${SMALL_BG[i % SMALL_BG.length]}`}
                  >
                    {card.badge && (
                      <span className="text-[10px] font-semibold tracking-[0.12em] text-white/80 uppercase">
                        {card.badge}
                      </span>
                    )}
                    <h3 className="mt-3 text-sm font-bold">{card.title}</h3>
                    {card.shortDesc && (
                      <p className="mt-3 text-xs leading-relaxed text-white/80">
                        {card.shortDesc}
                      </p>
                    )}
                    <div className="mt-auto flex items-end justify-between pt-6">
                      <span className="text-[11px] text-white/80">
                        {formatDate(card.createdAt)}
                      </span>
                      <CircleArrow light />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Wide image card */}
            {wide && (
              <Link
                href={"#"}
                className="group relative block min-h-38 flex-1 overflow-hidden rounded-2xl bg-slate-800"
              >
                {wide.img && (
                  <Image
                    src={wide.img}
                    alt={wide.title}
                    fill
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    unoptimized={/^https?:\/\//i.test(wide.img)}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-5 text-white">
                  <span className="mb-3 block h-px w-4 bg-white/80" />
                  <p className="max-w-40 text-xs leading-snug font-semibold">
                    {wide.title}
                  </p>
                </div>
              </Link>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
};

export default Blog;
