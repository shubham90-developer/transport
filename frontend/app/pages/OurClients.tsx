"use client";

import { useGetClientsQuery } from "@/store/clientsApi";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo } from "react";
import { FiArrowRight } from "react-icons/fi";

/* ----------------------------- Config ----------------------------- */

const SPEED_SECONDS = 40; // time for one full loop (higher = slower)
const MIN_LOGOS_PER_HALF = 10; // repeat logos so the marquee never shows a gap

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

  const logos = useMemo(() => {
    const base = (Array.isArray(data) ? data : [])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((c: any) => c.status === undefined || c.status === "active")
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
      .map(toLogo)
      .filter((l) => l.src);

    if (base.length === 0) return [];
    const repeat = Math.ceil(MIN_LOGOS_PER_HALF / base.length);
    return Array.from({ length: repeat }, () => base).flat();
  }, [data]);

  if (!isLoading && logos.length === 0) return null;

  return (
    <section
      aria-label="Our clients"
      aria-busy={isLoading}
      className="border-b border-slate-200 bg-slate-50"
    >
      <style>{`
        @keyframes clients-marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .clients-track {
          animation: clients-marquee ${SPEED_SECONDS}s linear infinite;
          will-change: transform;
        }
        .clients-marquee:hover .clients-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .clients-track { animation: none; }
        }
      `}</style>

      <div className="mx-auto flex max-w-screen-2xl flex-wrap items-center gap-x-6 gap-y-4 px-4 py-5 sm:px-6 lg:flex-nowrap lg:gap-0 lg:py-6">
        {/* Heading */}
        <div className="order-1 shrink-0 lg:pr-8 xl:pr-10">
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            Trusted by
          </p>
          <p className="text-lg leading-tight font-semibold text-[#0a1f52] sm:text-xl">
            <span className="text-[#0b3fc7]">3,100+</span> clients
          </p>
        </div>

        {/* Link */}
        <Link
          href="/clients"
          className="group order-2 ml-auto inline-flex shrink-0 items-center gap-2.5 text-xs font-semibold tracking-[0.15em] text-[#0a1f52] uppercase transition-colors hover:text-[#0b3fc7] lg:order-3 lg:ml-0 lg:border-l lg:border-slate-200 lg:pl-8 xl:pl-10"
        >
          Our Clients
          <FiArrowRight
            size={18}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>

        {/* Logo slider */}
        <div className="clients-marquee order-3 w-full min-w-0 overflow-hidden mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] lg:order-2 lg:w-auto lg:flex-1 lg:border-l lg:border-slate-200">
          {isLoading ? (
            /* Loading skeleton */
            <div className="flex items-center overflow-hidden">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex shrink-0 items-center px-7 sm:px-10 xl:px-14"
                >
                  <div className="h-7 w-24 animate-pulse rounded bg-slate-200 sm:h-8 sm:w-28" />
                </div>
              ))}
            </div>
          ) : (
            <div className="clients-track flex w-max items-center">
              {[0, 1].map((half) => (
                <div
                  key={half}
                  className="flex shrink-0 items-center"
                  aria-hidden={half === 1}
                >
                  {logos.map((logo, i) => (
                    <div
                      key={`${half}-${logo.id}-${i}`}
                      className="flex shrink-0 items-center px-7 sm:px-10 xl:px-14"
                    >
                      <Image
                        src={logo.src}
                        alt={half === 0 ? logo.name : ""}
                        width={140}
                        height={48}
                        unoptimized={/^https?:\/\//i.test(logo.src)}
                        className="h-7 w-auto object-contain opacity-60 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 sm:h-8"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default OurClients;
