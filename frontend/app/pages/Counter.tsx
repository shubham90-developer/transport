"use client";

import { useGetCounterQuery } from "@/store/counterApi";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { BsBuilding } from "react-icons/bs";
import { FaHandshake, FaRegStar } from "react-icons/fa";

/* ---------- Parse "500+" / "98%" / "1,200" into number + prefix/suffix ---------- */
const parseStat = (raw: string) => {
  const m = /^(\D*?)(\d[\d,]*)(\D*)$/.exec((raw ?? "").trim());
  if (!m) return null; // not a plain number: show the text as-is
  return {
    prefix: m[1],
    end: Number(m[2].replace(/,/g, "")),
    suffix: m[3],
  };
};

/* ---------- Count-up (starts when visible, respects reduced motion) ---------- */
const CountUp = ({
  value: raw,
  duration = 1600,
}: {
  value: string;
  duration?: number;
}) => {
  const parsed = useMemo(() => parseStat(raw), [raw]);
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !parsed) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(parsed.end);
      return;
    }

    let raf = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
          setValue(Math.round(parsed.end * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [parsed, duration]);

  if (!parsed) return <span>{raw}</span>;

  return (
    <span ref={ref} className="tabular-nums">
      {parsed.prefix}
      {value.toLocaleString("en-US")}
      {parsed.suffix}
    </span>
  );
};

/* ---------- Skeleton ---------- */
const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/15 ${className}`} />
);

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="w-full px-4 py-2 sm:px-6 sm:py-8 lg:px-8"
  >
    <div className="mx-auto max-w-screen-2xl">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#071a4d] via-[#0a2566] to-[#0d3590] shadow-[0_20px_50px_-15px_rgba(7,26,77,0.6)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 right-6 hidden h-24 w-24 bg-[radial-gradient(circle,#93c5fd_1.5px,transparent_1.5px)] bg-size-[12px_12px] opacity-30 lg:block"
        />
        <div className="relative flex flex-col lg:flex-row lg:items-stretch">
          {children}
        </div>
      </div>
    </div>
  </section>
);

const CounterSkeleton = () => (
  <Shell busy>
    <Bone className="h-44 w-full shrink-0 rounded-none sm:h-52 lg:h-auto lg:w-[26%]" />
    <div className="flex flex-1 flex-col justify-center gap-3 px-6 pt-4 pb-2 sm:px-8 lg:py-10">
      <Bone className="h-4 w-44" />
      <Bone className="h-8 w-full max-w-md" />
      <Bone className="h-8 w-3/4 max-w-sm" />
    </div>
    <div className="grid grid-cols-3 divide-x divide-white/15 px-2 pt-4 pb-6 sm:px-6 lg:w-[44%] lg:shrink-0 lg:py-10 lg:pr-10">
      {[0, 1, 2].map((n) => (
        <div key={n} className="flex flex-col items-center gap-2 px-2 sm:px-4">
          <Bone className="h-7 w-7 rounded-full" />
          <Bone className="h-8 w-16" />
          <Bone className="h-3 w-20" />
        </div>
      ))}
    </div>
  </Shell>
);

/* ---------- Component ---------- */
const Counter = () => {
  const { data, isLoading } = useGetCounterQuery();
  const counter = data?.[0];

  if (isLoading) return <CounterSkeleton />;
  if (!counter) return null;

  const stats = [
    {
      icon: <FaHandshake className="h-8 w-8" />,
      value: counter.HappyClients,
      label: "Happy Clients",
    },
    {
      icon: <BsBuilding className="h-7 w-7" />,
      value: counter.Cities,
      label: "Cities",
    },
    {
      icon: <FaRegStar className="h-7 w-7" />,
      value: counter.ClientSatisfaction,
      label: "Client Satisfaction",
    },
  ].filter((s) => s.value);

  return (
    <Shell>
      {/* Building image, fades into the navy */}
      <div className="relative h-44 w-full shrink-0 sm:h-52 lg:h-auto lg:w-[26%]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/breadcrumb/1.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-[#071a4d] via-[#071a4d]/30 to-transparent lg:bg-linear-to-r lg:from-transparent lg:via-[#071a4d]/30 lg:to-[#0a2566]"
        />
      </div>

      {/* Heading */}
      <div className="flex flex-1 flex-col justify-center px-6 pt-2 pb-2 sm:px-8 lg:py-10">
        {counter.subtitle && (
          <p className="flex items-center gap-3 text-xs font-semibold text-amber-300 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-amber-300" />
            {counter.subtitle}
          </p>
        )}
        {counter.title && (
          <h2 className="mt-3 max-w-md text-2xl leading-tight font-extrabold tracking-tight text-white sm:text-3xl xl:text-4xl">
            {counter.title}
          </h2>
        )}
      </div>

      {/* Stats */}
      <dl className="grid grid-cols-3 divide-x divide-white/15 px-2 pt-4 pb-6 sm:px-6 lg:w-[44%] lg:shrink-0 lg:py-10 lg:pr-10">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col items-center justify-center gap-1.5 px-2 text-center sm:px-4"
          >
            <span className="text-amber-300">{s.icon}</span>
            <dd className="text-2xl font-extrabold text-white sm:text-3xl xl:text-4xl">
              <CountUp value={s.value} />
            </dd>
            <dt className="text-[11px] font-medium text-blue-100/80 sm:text-sm">
              {s.label}
            </dt>
          </div>
        ))}
      </dl>
    </Shell>
  );
};

export default Counter;
