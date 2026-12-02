"use client";

import { useGetClientsQuery } from "@/store/clientsApi";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo } from "react";
import { FiArrowRight } from "react-icons/fi";

/* ----------------------------- Config ----------------------------- */

type Logo = { id: string; name: string; src: string };

// Map one API item to a logo. Adjust the field names to match your clients API.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toLogo = (c: Record<string, any>, i: number): Logo => ({
  id: String(c._id ?? c.id ?? i),
  name: c.name ?? c.title ?? "Client",
  src: c.logo ?? c.image ?? c.img ?? c.src ?? "",
});

/* ----------------------------- Component ----------------------------- */

const OurClients = () => {
  const { data, isLoading } = useGetClientsQuery();

  const logos = useMemo(
    () =>
      (Array.isArray(data) ? data : [])
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .filter((c: any) => c.status === undefined || c.status === "active")
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
        .map(toLogo)
        .filter((l) => l.src),
    [data],
  );

  if (!isLoading && logos.length === 0) return null;

  return (
    <section
      aria-label="Our clients"
      aria-busy={isLoading}
      className="border-b border-slate-200 bg-slate-50"
    >
      <div className="mx-auto max-w-screen-2xl px-4 py-8 sm:px-6 lg:py-10">
        {/* Heading + link */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:mb-8">
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            Trusted by <span className="text-[#0b3fc7]">3,100+</span> clients
          </p>

          <Link
            href="/clients"
            className="group inline-flex shrink-0 items-center gap-2.5 text-xs font-semibold tracking-[0.15em] text-[#0a1f52] uppercase transition-colors hover:text-[#0b3fc7]"
          >
            Our Clients
            <FiArrowRight
              size={18}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Logo grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
          {isLoading
            ? Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="flex h-24 animate-pulse items-center justify-center rounded-2xl bg-slate-200"
                />
              ))
            : logos.map((logo) => (
                <div
                  key={logo.id}
                  className="group flex h-24 items-center justify-center rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-900/10"
                >
                  <Image
                    src={logo.src}
                    alt={logo.name}
                    width={140}
                    height={48}
                    unoptimized={/^https?:\/\//i.test(logo.src)}
                    className="h-10 w-auto max-w-full object-contain opacity-60 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                  />
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default OurClients;
