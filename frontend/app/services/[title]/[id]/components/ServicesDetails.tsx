"use client";

import { IService, useGetServiceByIdQuery } from "@/store/servicesApi";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BsArrowUpRight } from "react-icons/bs";
import { LuBadgeCheck, LuSparkles } from "react-icons/lu";

/* ---------- small helpers ---------- */

// icons come from the API as image URLs; fall back to a lucide icon
const RemoteIcon = ({
  src,
  Fallback,
  className = "h-5 w-5",
}: {
  src?: string;
  Fallback: React.ElementType;
  className?: string;
}) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      className={`${className} object-contain`}
    />
  ) : (
    <Fallback className={className} />
  );

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`rounded bg-slate-200 ${className}`} />
);

const ServicesDetailsSkeleton = () => (
  <section className="relative overflow-hidden bg-white" aria-busy="true">
    <div className="relative mx-auto max-w-screen-2xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="grid animate-pulse items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        {/* content */}
        <div>
          <Bar className="h-3 w-48" />
          <Bar className="mt-4 h-9 w-3/4" />

          <div className="mt-6 max-w-xl space-y-3">
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-full" />
            <Bar className="h-4 w-2/3" />
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-2xl border border-slate-200 p-4"
              >
                <div className="h-12 w-12 shrink-0 rounded-xl bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <Bar className="h-3 w-24" />
                  <Bar className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 flex gap-3">
            <div className="h-12 w-44 rounded-full bg-slate-200" />
            <div className="h-12 w-32 rounded-full bg-slate-200" />
          </div>
        </div>

        {/* image */}
        <div className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md">
          <div className="aspect-4/5 rounded-t-[14rem] rounded-b-4xl bg-slate-200" />
        </div>
      </div>
    </div>
  </section>
);

/* ---------- state card (error / not found) ---------- */
const StateCard = ({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) => (
  <section className="bg-white">
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h2 className="text-2xl font-extrabold text-[#0a1f5c]">{title}</h2>
      <div className="mt-6 flex justify-center gap-3">{children}</div>
    </div>
  </section>
);

/* ---------- page section ---------- */
const ServicesDetails = () => {
  const params = useParams<{ title?: string; id?: string }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const {
    data: service,
    isLoading,
    isError,
    refetch,
  } = useGetServiceByIdQuery(id as string, { skip: !id });

  if (isLoading) return <ServicesDetailsSkeleton />;

  if (isError)
    return (
      <StateCard title="We couldn’t load this service.">
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-full bg-[#0a1f5c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2a7a]"
        >
          Try again
        </button>
        <Link
          href="/services"
          className="rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          All services
        </Link>
      </StateCard>
    );

  if (!service)
    return (
      <StateCard title="Service not found.">
        <Link
          href="/services"
          className="rounded-full bg-[#0a1f5c] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d2a7a]"
        >
          View all services
        </Link>
      </StateCard>
    );

  return <ServiceDetailsContent service={service} />;
};

/* ---------- content ---------- */
const ServiceDetailsContent = ({ service }: { service: IService }) => {
  const features = service.keyPoints ?? [];
  const chips = (service.whatsInclude ?? []).slice(0, 2);

  return (
    <section className="relative overflow-hidden bg-white">
      {/* dotted grid + glows */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
            maskImage:
              "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 70% 30%, black 0%, transparent 65%)",
          }}
        />
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/50 blur-3xl" />
        <div className="absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-screen-2xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          {/* ───── content ───── */}
          <div>
            <div>
              <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
                {service.subtitle}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
                {service.title}
              </h2>
            </div>

            <p className="mt-6 max-w-xl whitespace-pre-line text-lg leading-relaxed text-slate-600">
              {service.desc}
            </p>

            {features.length > 0 && (
              <ul className="mt-9 grid gap-4 sm:grid-cols-2">
                {features.map((f, i) => (
                  <li
                    key={`${f.title}-${i}`}
                    className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/10"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">
                        {f.title}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {f.subtitle}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pl-7 pr-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/25 outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                Enquiry Now
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                  <BsArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </div>

          {/* ───── image ───── */}
          <div className="relative mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md">
            {/* spinning dashed ring */}
            <div
              aria-hidden
              className="absolute -right-8 -top-8 h-44 w-44 animate-spin rounded-full border-2 border-dashed border-amber-400/70 motion-reduce:animate-none"
              style={{ animationDuration: "30s" }}
            />
            {/* offset frame */}
            <div
              aria-hidden
              className="absolute -bottom-4 -left-4 h-full w-full rounded-t-[14rem] rounded-b-4xl border-2 border-blue-200"
            />

            {/* arch-shaped image */}
            <div className="relative aspect-4/5 overflow-hidden rounded-t-[14rem] rounded-b-4xl bg-linear-to-br from-sky-600 to-blue-800 shadow-2xl shadow-blue-900/25">
              {service.img && (
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${service.img})` }}
                  role="img"
                  aria-label={service.title}
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent" />
            </div>

            {/* glass chip – top left */}
            {chips[0] && (
              <div className="absolute left-0 top-24 -translate-x-4 rounded-2xl border border-white/60 bg-white/70 px-4 py-3 shadow-xl backdrop-blur-xl sm:-translate-x-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a1f5c] text-amber-400">
                    <LuBadgeCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {chips[0].title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {chips[0].subtitle}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* floating card – bottom right */}
            {chips[1] && (
              <div className="absolute -bottom-6 -right-3 flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-xl sm:-right-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <LuSparkles className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {chips[1].title}
                  </p>
                  <p className="text-xs text-slate-500">{chips[1].subtitle}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesDetails;
