"use client";

import { useGetWhyChooseUsQuery } from "@/store/whyChooseUsApi";
import React from "react";
import {
  BsAward,
  BsClock,
  BsGear,
  BsGeoAlt,
  BsHeadset,
  BsLightning,
  BsPeople,
  BsPatchCheck,
  BsShieldCheck,
  BsStar,
  BsTrophy,
} from "react-icons/bs";
import type { IconType } from "react-icons";

/* `feature.icon` from the API can be:
   - an image URL / path  -> rendered as <img>
   - a react-icons name   -> looked up below (add more names as needed)
   - anything else        -> default icon */
const ICONS: Record<string, IconType> = {
  BsAward,
  BsClock,
  BsGear,
  BsGeoAlt,
  BsHeadset,
  BsLightning,
  BsPeople,
  BsPatchCheck,
  BsShieldCheck,
  BsStar,
  BsTrophy,
};

const FeatureIcon = ({ icon }: { icon: string }) => {
  const value = (icon ?? "").trim();

  if (/^(https?:)?\/\//i.test(value) || value.startsWith("/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={value}
        alt=""
        aria-hidden="true"
        className="h-7 w-7 object-contain"
      />
    );
  }

  const Icon = ICONS[value] ?? BsPatchCheck;
  return <Icon className="h-7 w-7 text-blue-700" />;
};

/* ---------- Layout shell shared by content + skeleton ---------- */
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
    <div className="relative mx-auto max-w-screen-2xl overflow-hidden rounded-3xl bg-linear-to-r from-white via-white to-sky-50 sm:shadow-[0_10px_40px_-12px_rgba(15,23,42,0.15)] sm:ring-1 sm:ring-slate-900/5">
      {children}
    </div>
  </section>
);

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const WhyChooseUsSkeleton = () => (
  <Shell busy>
    <div className="pointer-events-none absolute top-0 right-0 h-48 w-4/5 animate-pulse bg-slate-100 sm:w-3/5 lg:inset-y-0 lg:h-full lg:w-[42%]" />
    <div className="relative z-10 px-5 py-8 sm:px-8 lg:max-w-[62%] lg:py-10">
      <Bone className="h-4 w-32" />
      <Bone className="mt-3 h-8 w-64" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((n) => (
          <div
            key={n}
            className="flex flex-col items-center gap-3 rounded-2xl bg-blue-50/90 px-3 py-5"
          >
            <Bone className="h-7 w-7 rounded-full" />
            <Bone className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  </Shell>
);

/* ---------- Component ---------- */
const WhyChooseUs = () => {
  const { data, isLoading } = useGetWhyChooseUsQuery();

  // single document: first one that is not soft-deleted
  const item = data?.find((d) => !d.isDeleted);

  if (isLoading) return <WhyChooseUsSkeleton />;
  if (!item) return null;

  const features = item.features ?? [];

  return (
    <Shell>
      {/* Image: fades toward bottom-left on mobile, toward the left on desktop */}
      {item.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.image}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute top-0 right-0 h-48 w-4/5 object-cover mask-[linear-gradient(to_bottom_left,#000_20%,transparent_55%)] sm:w-3/5 lg:inset-y-0 lg:h-full lg:w-[42%] lg:mask-[linear-gradient(to_left,#000_50%,transparent)]"
        />
      )}

      <div className="relative z-10 px-5 py-8 sm:px-8 lg:max-w-[62%] lg:py-10">
        {item.title && (
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-amber-400" />
            {item.title}
          </p>
        )}
        {item.subTitle && (
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            {item.subTitle}
          </h2>
        )}

        {features.length > 0 && (
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {features.map((f, i) => (
              <li
                key={`${f.title}-${i}`}
                className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-blue-50/90 px-3 py-5 text-center transition-colors hover:bg-blue-100/70"
              >
                <FeatureIcon icon={f.icon} />
                <span className="text-sm leading-snug font-semibold text-slate-800">
                  {f.title}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Shell>
  );
};

export default WhyChooseUs;
