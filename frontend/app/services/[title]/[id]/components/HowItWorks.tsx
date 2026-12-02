"use client";

import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LuBadgeCheck } from "react-icons/lu";

// Tailwind can't build class names dynamically, so map the column count.
const lgCols: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

/* ---------- step icon ---------- */
// accepts an image link, or an Iconify name like "solar:clipboard-list-bold"
const iconSrc = (value?: string) => {
  const icon = value?.trim();
  if (!icon) return "";
  if (/^(https?:\/\/|\/|data:image\/)/i.test(icon)) return icon;

  const match = icon.match(/^([a-z0-9-]+):([a-z0-9-]+)$/i);
  // %230a1f5c is the dark blue "#0a1f5c"
  return match
    ? `https://api.iconify.design/${match[1]}/${match[2]}.svg?color=%230a1f5c`
    : "";
};

const StepIcon = ({ icon }: { icon?: string }) => {
  const src = iconSrc(icon);
  // remember which link failed, so a new link is tried again
  const [failedSrc, setFailedSrc] = useState("");

  if (!src || failedSrc === src) return <LuBadgeCheck className="h-6 w-6" />;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden="true"
      onError={() => setFailedSrc(src)}
      className="h-6 w-6 object-contain"
    />
  );
};

/* ---------- shared background ---------- */
const Background = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0">
    <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-blue-500/30 blur-3xl" />
    <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />
    <div
      className="absolute inset-0 opacity-[0.07]"
      style={{
        backgroundImage:
          "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        maskImage:
          "radial-gradient(ellipse at center, black 0%, transparent 75%)",
        WebkitMaskImage:
          "radial-gradient(ellipse at center, black 0%, transparent 75%)",
      }}
    />
  </div>
);

/* ---------- skeleton ---------- */
const StepSkeleton = () => (
  <li className="relative animate-pulse rounded-3xl border border-white/10 bg-white/5 p-6 pt-10">
    <span className="absolute -top-7 left-6 h-14 w-14 rounded-2xl bg-white/15" />
    <div className="mt-2 h-5 w-2/3 rounded bg-white/15" />
    <div className="mt-3 space-y-2">
      <div className="h-3 w-full rounded bg-white/10" />
      <div className="h-3 w-4/5 rounded bg-white/10" />
    </div>
  </li>
);

const HowItWorks = () => {
  const params = useParams<{ id?: string }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data: service, isLoading } = useGetServiceByIdQuery(id as string, {
    skip: !id,
  });

  // server and first client render must match, so show the skeleton until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  const loading = !mounted || isLoading;

  const steps = service?.howItWorks ?? [];

  // loaded but nothing to show (or request failed) → hide the section
  if (!loading && steps.length === 0) return null;

  const cols = lgCols[steps.length] ?? "lg:grid-cols-4";

  return (
    <section className="relative overflow-hidden bg-[#0a1f5c] py-16 sm:py-24">
      <Background />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        {loading ? (
          <div className="flex animate-pulse flex-col items-center">
            <div className="h-3 w-32 rounded bg-white/15" />
            <div className="mt-4 h-9 w-56 rounded bg-white/15" />
          </div>
        ) : (
          <div className="text-center">
            {service?.howItWorkTitle && (
              <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-widest text-amber-400 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
                {service.howItWorkTitle}
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              </p>
            )}
            {service?.howItWorkSubTitle && (
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {service.howItWorkSubTitle}
              </h2>
            )}
          </div>
        )}

        <ol
          className={`relative mt-16 grid gap-6 sm:grid-cols-2 ${
            loading ? "lg:grid-cols-4" : cols
          }`}
          aria-busy={loading}
        >
          {/* connector line (desktop) */}
          {(loading || steps.length > 1) && (
            <span
              aria-hidden
              className="absolute left-[12%] right-[12%] top-7 hidden h-px bg-linear-to-r from-transparent via-amber-400/50 to-transparent lg:block"
            />
          )}

          {loading
            ? Array.from({ length: 4 }).map((_, i) => <StepSkeleton key={i} />)
            : steps.map((step, i) => (
                <li
                  key={`${step.title}-${i}`}
                  className="group relative rounded-3xl border border-white/10 bg-white/5 p-6 pt-10 backdrop-blur transition duration-300 hover:-translate-y-1.5 hover:border-amber-400/40 hover:bg-white/10"
                >
                  {/* icon badge sitting on the top edge */}
                  <span className="absolute -top-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400 text-[#0a1f5c] shadow-lg shadow-amber-400/30 transition-transform duration-300 group-hover:rotate-6">
                    <StepIcon icon={step.icon} />
                  </span>

                  {/* big faded number */}
                  <span className="absolute right-5 top-3 text-6xl font-black leading-none text-white/10 transition-colors group-hover:text-amber-400/25">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-blue-100/70">
                    {step.subtitle}
                  </p>
                </li>
              ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
