"use client";

import { useGetPrivacyQuery } from "@/store/privacyPolicyApi";
import { useMemo } from "react";

/* ---------- helpers ---------- */

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Adds an id to every <h2> and returns the menu entries.
// Regex-based so it works the same on server and client (no DOMParser).
const buildToc = (html: string) => {
  const toc: { id: string; title: string }[] = [];
  const used = new Set<string>();

  const content = html.replace(
    /<h2([^>]*)>([\s\S]*?)<\/h2>/gi,
    (_match, attrs: string, inner: string) => {
      const title = stripTags(inner);
      if (!title) return _match;

      let id = slugify(title) || `section-${toc.length + 1}`;
      while (used.has(id)) id = `${id}-${toc.length + 1}`;
      used.add(id);
      toc.push({ id, title });

      const cleanAttrs = attrs.replace(/\sid=("[^"]*"|'[^']*')/i, "");
      return `<h2${cleanAttrs} id="${id}">${inner}</h2>`;
    },
  );

  return { content, toc };
};

const formatDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
};

// Styles for the editor's HTML (works without the typography plugin)
const richText =
  "leading-relaxed " +
  "[&_h2]:mt-10 [&_h2]:scroll-mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-[#0a1f5c] [&_h2:first-child]:mt-0 " +
  "[&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#0a1f5c] " +
  "[&_p]:mt-3 " +
  "[&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mt-1.5 " +
  "[&_a]:font-medium [&_a]:text-blue-700 [&_a]:underline hover:[&_a]:text-blue-900 " +
  "[&_strong]:font-semibold [&_strong]:text-slate-800 " +
  "[&_blockquote]:mt-4 [&_blockquote]:border-l-4 [&_blockquote]:border-amber-400 [&_blockquote]:pl-4 [&_blockquote]:italic";

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`rounded bg-slate-200 ${className}`} />
);

const PrivacySkeleton = () => (
  <main className="mx-auto max-w-5xl animate-pulse px-6" aria-busy="true">
    <section className="border-b border-slate-100 pb-12 pt-16 sm:pt-24">
      <Bar className="h-3 w-48" />
      <Bar className="mt-5 h-11 w-2/3" />
      <Bar className="mt-5 h-4 w-full max-w-xl" />
      <Bar className="mt-2 h-4 w-3/5 max-w-xl" />
    </section>

    <div className="grid gap-12 py-12 md:grid-cols-[210px_1fr]">
      <div className="hidden space-y-4 border-l border-slate-200 pl-4 md:block">
        {Array.from({ length: 6 }).map((_, i) => (
          <Bar key={i} className="h-3 w-3/4" />
        ))}
      </div>

      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-200 p-7 sm:p-8">
          <Bar className="h-6 w-1/3" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Bar
                key={i}
                className={`h-3 ${i % 3 === 2 ? "w-2/3" : "w-full"}`}
              />
            ))}
          </div>
          <Bar className="mt-10 h-6 w-1/4" />
          <div className="mt-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Bar key={i} className={`h-3 ${i === 3 ? "w-1/2" : "w-full"}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  </main>
);

/* ---------- page ---------- */
const PrivacyPolicy = () => {
  const { data, isLoading, isError, refetch } = useGetPrivacyQuery();

  // a single policy document: first non-deleted entry
  const policy = data?.find((p) => !p.isDeleted) ?? data?.[0];

  const { content, toc } = useMemo(
    () => buildToc(policy?.content ?? ""),
    [policy?.content],
  );

  return (
    <div className="min-h-screen bg-white text-slate-600 antialiased">
      {isLoading ? (
        <PrivacySkeleton />
      ) : isError || !policy ? (
        <main className="mx-auto max-w-3xl px-6 py-28 text-center">
          <h1 className="text-2xl font-extrabold text-[#0a1f5c]">
            {isError
              ? "We couldn’t load the privacy policy."
              : "The privacy policy isn’t available yet."}
          </h1>
          {isError && (
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-6 rounded-full bg-[#0a1f5c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2a7a]"
            >
              Try again
            </button>
          )}
        </main>
      ) : (
        <main className="mx-auto max-w-5xl px-6">
          {/* Hero */}
          <section className="border-b border-slate-100 pb-12 pt-16 sm:pt-24">
            <p className="flex items-center gap-3 text-sm font-medium text-slate-500">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              {policy.subTitle ||
                (formatDate(policy.updatedAt) &&
                  `Last updated ${formatDate(policy.updatedAt)}`)}
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-5xl">
              {policy.title}
            </h1>
            {policy.shortDesc && (
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-500">
                {policy.shortDesc}
              </p>
            )}
            {policy.subTitle && formatDate(policy.updatedAt) && (
              <p className="mt-4 text-sm text-slate-400">
                Last updated {formatDate(policy.updatedAt)}
              </p>
            )}
          </section>

          <div
            className={`grid gap-12 py-12 ${
              toc.length > 0 ? "md:grid-cols-[210px_1fr]" : ""
            }`}
          >
            {/* Side menu (built from the content's <h2> headings) */}
            {toc.length > 0 && (
              <nav className="hidden md:block" aria-label="Contents">
                <div className="sticky top-8 flex flex-col gap-1 border-l border-slate-200">
                  {toc.map((s) => (
                    <a
                      key={s.id}
                      href={`#${s.id}`}
                      className="-ml-px border-l-2 border-transparent px-4 py-2 text-sm text-slate-500 transition hover:border-amber-400 hover:text-[#0a1f5c]"
                    >
                      {s.title}
                    </a>
                  ))}
                </div>
              </nav>
            )}

            {/* Content */}
            <div className="space-y-5">
              <article className="rounded-2xl border border-slate-200 p-7 sm:p-8">
                <div
                  className={richText}
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              </article>
            </div>
          </div>
        </main>
      )}
    </div>
  );
};

export default PrivacyPolicy;
