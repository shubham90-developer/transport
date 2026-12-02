"use client";

import React, { useEffect, useState } from "react";
import { BsArrowUpRight, BsChatQuote } from "react-icons/bs";
import { useGetBlogsQuery } from "@/store/blogApi";

const formatDate = (value?: string) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
};

// about 200 words per minute, HTML tags ignored
const readTime = (html = "") => {
  const words = html
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

/* ---------- Small pieces ---------- */

const label = "text-[11px] font-semibold uppercase tracking-[0.18em]";

const ArrowCircle = ({ light = false }: { light?: boolean }) => (
  <span
    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none ${
      light ? "border-white/60 text-white" : "border-slate-800 text-slate-900"
    }`}
  >
    <BsArrowUpRight className="h-3.5 w-3.5" />
  </span>
);

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

/* ---------- Page ---------- */

const Blog = () => {
  // show API data only after mount, so server and first client render match
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const { data = [], isLoading, isError } = useGetBlogsQuery();

  // TEMPORARY: check createdAt in the browser console, then remove
  useEffect(() => {
    if (data.length === 0) return;

    console.table(
      data.map((b) => ({ title: b.title, createdAt: b.createdAt })),
    );
  }, [data]);

  if (!mounted || isLoading) {
    return (
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-16 sm:px-8 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    );
  }

  // published blogs, newest first
  const blogs = data
    .filter((b) => b.status === "active" && !b.isDeleted)
    .sort(
      (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
    );

  if (blogs.length === 0) {
    return (
      <p className="px-4 py-16 text-center text-slate-500">
        {isError
          ? "Unable to load blogs. Please try again later."
          : "No blogs yet."}
      </p>
    );
  }

  // 1: featured, 2-3: small cards, 4: strip, 5: image banner, rest: grid
  const [featured, second, third, strip, banner, ...posts] = blogs;
  const smallCards = [second, third].filter(Boolean);

  return (
    <>
      {/* ===== Highlights (bento) ===== */}
      <section className="bg-white px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
                <span className="h-0.5 w-10 rounded-full bg-amber-400" />
                Keep In Touch
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl lg:text-5xl">
                Latest Updates From Our Team
              </h1>
              <p className="mt-3 text-slate-500">
                The latest news, updates and milestones from across the company.
              </p>
            </div>
          </div>

          {/* Bento grid */}
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {/* Left column */}
            <div className="flex flex-col gap-5">
              {/* Featured */}
              <div
                className={`group flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white sm:flex-row ${focusRing}`}
              >
                <div className="h-56 sm:h-auto sm:w-[45%]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featured.img}
                    alt={featured.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className={`${label} text-slate-500`}>
                    {featured.category}
                  </p>
                  <h2 className="mt-4 text-xl font-semibold leading-snug text-slate-900 sm:text-2xl">
                    {featured.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-slate-500">
                    {featured.shortDesc}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-6">
                    <p className="text-xs text-slate-500">
                      {formatDate(featured.createdAt)}
                      <span className="mx-2">&middot;</span>
                      {readTime(featured.desc)}
                    </p>
                    <ArrowCircle />
                  </div>
                </div>
              </div>

              {/* Quote strip */}
              {strip && (
                <div
                  className={`group flex items-center gap-5 rounded-3xl bg-linear-to-r from-slate-800 to-slate-500 p-6 ${focusRing}`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                    <BsChatQuote className="h-5 w-5" />
                  </span>
                  <div className="hidden h-14 w-px bg-white/25 sm:block" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-3 text-sm leading-relaxed text-white">
                      {strip.quote || strip.shortDesc}
                    </p>
                    <p className="mt-2 text-xs text-slate-300">
                      {formatDate(strip.createdAt)}
                    </p>
                  </div>
                  <ArrowCircle light />
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="flex flex-col gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {smallCards.map((c, i) => (
                  <div
                    key={c._id}
                    className={`group flex flex-col rounded-3xl p-6 text-white ${i === 0 ? "bg-slate-800" : "bg-slate-600"} ${focusRing}`}
                  >
                    <p className={`${label} text-slate-200`}>{c.category}</p>
                    <h2 className="mt-4 text-lg font-semibold">{c.title}</h2>
                    <p className="mt-4 text-sm leading-relaxed text-slate-200">
                      {c.shortDesc}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-6">
                      <p className="text-xs text-slate-300">
                        {formatDate(c.createdAt)}
                      </p>
                      <ArrowCircle light />
                    </div>
                  </div>
                ))}
              </div>

              {/* Image banner */}
              {banner && (
                <div
                  className={`group relative flex min-h-55 flex-1 items-end overflow-hidden rounded-3xl ${focusRing}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={banner.img}
                    alt={banner.title}
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="relative p-6">
                    <span className="mb-2 block h-0.5 w-6 rounded-full bg-amber-400" />
                    <p className="max-w-[16rem] text-sm font-semibold text-white">
                      {banner.title}
                    </p>
                    <p className="mt-2 text-xs text-slate-200">
                      {formatDate(banner.createdAt)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===== All posts ===== */}
      {posts.length > 0 && (
        <section
          id="all-posts"
          className="bg-linear-to-b from-white to-slate-50 px-4 pb-20 pt-4 sm:px-8"
        >
          <div className="mx-auto max-w-7xl">
            <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
              <span className="h-0.5 w-10 rounded-full bg-amber-400" />
              More from our team
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              All insights
            </h2>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <div
                  key={post._id}
                  className={`group flex flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-[#0a1f5c]/20 motion-reduce:transition-none ${focusRing}`}
                >
                  <div className="relative aspect-16/10 overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.img}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 backdrop-blur">
                      {post.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="text-lg font-semibold leading-snug text-slate-900">
                      {post.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {post.shortDesc}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-5">
                      <p className="text-xs text-slate-500">
                        {formatDate(post.createdAt)}
                        <span className="mx-2">&middot;</span>
                        {readTime(post.desc)}
                      </p>
                      <ArrowCircle />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default Blog;
