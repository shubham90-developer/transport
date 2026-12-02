"use client";

import { IService, useGetServicesQuery } from "@/store/servicesApi";
import Link from "next/link";
import React, { useState } from "react";
import { LuArrowUpRight, LuSparkles } from "react-icons/lu";

// gradient shown behind the photo (and if the photo is missing) – cycles by index
const fallbacks = [
  "from-sky-600 to-blue-800",
  "from-indigo-600 to-blue-900",
  "from-slate-600 to-slate-900",
  "from-emerald-600 to-teal-900",
  "from-green-600 to-emerald-900",
  "from-blue-600 to-indigo-900",
];

/* ---------- skeleton ---------- */
const ServiceCardSkeleton = () => (
  <div className="relative aspect-4/5 animate-pulse overflow-hidden rounded-3xl bg-slate-200">
    <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
      <div className="h-12 w-12 rounded-2xl bg-slate-300" />
      <div className="h-6 w-9 rounded-full bg-slate-300" />
    </div>

    <div className="absolute inset-x-0 bottom-0 space-y-3 p-6">
      <div className="h-3 w-1/2 rounded bg-slate-300" />
      <div className="flex items-end justify-between gap-4">
        <div className="h-6 w-2/3 rounded bg-slate-300" />
        <div className="h-11 w-11 shrink-0 rounded-full bg-slate-300" />
      </div>
    </div>
  </div>
);

/* ---------- card ---------- */
const ServiceCard: React.FC<{ service: IService; index: number }> = ({
  service,
  index,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  return (
    <Link
      href={`/services/${encodeURIComponent(service.title)}/${service._id}`}
      className="group relative block aspect-4/5 overflow-hidden rounded-3xl bg-slate-900 shadow-xl shadow-slate-900/10 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      {/* service image (gradient fallback behind it) */}
      <div
        className={`absolute inset-0 bg-linear-to-br ${
          fallbacks[index % fallbacks.length]
        }`}
      />
      {service.img && !imgFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={service.img}
          alt={service.title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
      )}

      {/* overlays */}
      <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/50 to-slate-950/5" />
      <div className="absolute inset-0 bg-blue-700/0 transition-colors duration-500 group-hover:bg-blue-900/30" />

      {/* top row */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors duration-300 group-hover:bg-white group-hover:text-blue-700">
          {service.icon && !iconFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={service.icon}
              alt=""
              aria-hidden
              onError={() => setIconFailed(true)}
              className="h-6 w-6 object-contain"
            />
          ) : (
            <LuSparkles className="h-5 w-5" />
          )}
        </div>
        <span className="rounded-full border border-white/20 bg-black/20 px-3 py-1 text-xs font-semibold tabular-nums text-white/80 backdrop-blur">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
          {service.subtitle}
        </p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <h3 className="text-2xl font-bold leading-tight tracking-tight text-white">
            {service.title}
          </h3>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
            <LuArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45" />
          </span>
        </div>

        {/* description reveals on hover (always visible on touch screens) */}
        <div className="grid grid-rows-[1fr] transition-all duration-500 md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr]">
          <p className="overflow-hidden pt-3 text-sm leading-relaxed text-slate-200 md:opacity-0 md:transition-opacity md:duration-500 md:group-hover:opacity-100">
            {service.shortdesc}
          </p>
        </div>
      </div>
    </Link>
  );
};

/* ---------- section ---------- */
const Services: React.FC = () => {
  const {
    data: services = [],
    isLoading,
    isError,
    refetch,
  } = useGetServicesQuery();

  return (
    <section id="services" className="relative bg-slate-50">
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        {/* cards */}
        {isLoading ? (
          <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
            aria-label="Loading services"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <ServiceCardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center">
            <p className="font-semibold text-slate-800">
              We couldn&apos;t load our services right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-full bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
            >
              Try again
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center text-slate-600">
            Services will be available soon.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, i) => (
              <ServiceCard key={service._id} service={service} index={i} />
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="relative mt-14 flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-black px-8 py-8 text-center shadow-xl shadow-blue-900/20 sm:flex-row sm:text-left">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <h3 className="text-xl font-semibold text-white">
              Need Reliable Employee Transportation Services?
            </h3>
            <p className="mt-1 text-blue-100">
              Make employee commuting safe, comfortable, and hassle-free with
              our professional transportation solutions. Contact us today for
              customized transport services tailored to your business needs.
            </p>
          </div>
          <Link
            href="/contact"
            className="group relative inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Enquiry Now
            <LuArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Services;
