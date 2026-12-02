"use client";

import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useParams } from "next/navigation";

// Fade from the top-right corner towards the bottom-left.
const fade = "linear-gradient(to bottom left, black 0%, transparent 70%)";

/* ---------- skeleton ---------- */
const CardSkeleton = () => (
  <div className="animate-pulse overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm">
    <div className="h-44 bg-slate-200" />
    <div className="space-y-3 p-6">
      <div className="h-5 w-2/3 rounded bg-slate-200" />
      <div className="h-3 w-full rounded bg-slate-200" />
      <div className="h-3 w-4/5 rounded bg-slate-200" />
    </div>
  </div>
);

const WhatsInclude = () => {
  const params = useParams<{ id?: string }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data: service, isLoading } = useGetServiceByIdQuery(id as string, {
    skip: !id,
  });

  const items = service?.whatsInclude ?? [];

  // loaded but nothing to show (or request failed) → hide the section
  if (!isLoading && items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-slate-50 py-10 sm:py-12">
      {/* top-right corner background: image + blue gradient, fading out */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-0 h-112 w-full max-w-4xl"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url(/img/home-banner/6.png)",
            maskImage: fade,
            WebkitMaskImage: fade,
          }}
        />
        <div className="absolute inset-0 bg-linear-to-bl from-blue-600/40 via-indigo-500/15 to-transparent" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sky-400/30 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          What&apos;s included
        </h2>

        <div
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy={isLoading}
        >
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            : items.map((item, i) => (
                <div
                  key={`${item.title}-${i}`}
                  className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10"
                >
                  {/* image (gradient shows if the photo is missing) */}
                  <div className="relative h-44 overflow-hidden bg-linear-to-br from-sky-500 to-blue-800">
                    {item.img && (
                      <div
                        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                        style={{ backgroundImage: `url(${item.img})` }}
                        role="img"
                        aria-label={item.title}
                      />
                    )}
                    <div className="absolute inset-0 bg-linear-to-t from-slate-950/40 to-transparent" />
                    <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/30 bg-white/20 text-sm font-bold text-white backdrop-blur-md">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default WhatsInclude;
