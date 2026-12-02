"use client";

import { useGetAboutUsQuery } from "@/store/aboutUsApi";
import React from "react";
import type { IconType } from "react-icons";
import {
  LuUsers,
  LuShieldCheck,
  LuLightbulb,
  LuHandHelping,
  LuHeart,
  LuFlame,
  LuAward,
  LuArrowLeftRight,
  LuTarget,
  LuStar,
  LuClock,
  LuHeadset,
} from "react-icons/lu";

/* `icon` from the API can be:
   - an image URL / path  -> rendered as <img>
   - a react-icons name   -> looked up below (add more names as needed)
   - anything else        -> default icon */
const ICONS: Record<string, IconType> = {
  LuUsers,
  LuShieldCheck,
  LuLightbulb,
  LuHandHelping,
  LuHeart,
  LuFlame,
  LuAward,
  LuArrowLeftRight,
  LuTarget,
  LuStar,
  LuClock,
  LuHeadset,
};

const ValueIcon = ({ icon }: { icon: string }) => {
  const value = (icon ?? "").trim();

  if (/^(https?:)?\/\//i.test(value) || value.startsWith("/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={value}
        alt=""
        aria-hidden="true"
        className="h-6 w-6 object-contain"
      />
    );
  }

  const Icon = ICONS[value] ?? LuAward;
  return <Icon className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />;
};

const Shell = ({
  children,
  busy,
}: {
  children: React.ReactNode;
  busy?: boolean;
}) => (
  <section
    aria-busy={busy}
    className="w-full bg-slate-50 py-16 text-slate-800 sm:py-20"
  >
    <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      {children}
    </div>
  </section>
);

const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const CoreValueSkeleton = () => (
  <Shell busy>
    <Bone className="h-4 w-28" />
    <Bone className="mt-3 h-8 w-full max-w-md" />
    <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="border-b border-slate-200 py-10 sm:pr-8">
          <Bone className="h-12 w-12 rounded-full" />
          <Bone className="mt-6 h-5 w-28" />
          <div className="mt-3 max-w-[16rem] space-y-2">
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-full" />
            <Bone className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  </Shell>
);

const CoreValue = () => {
  const { data, isLoading } = useGetAboutUsQuery();

  // single document: first one that is not soft-deleted
  const about = data?.find((d) => !d.isDeleted);

  if (isLoading) return <CoreValueSkeleton />;
  if (!about) return null;

  const values = (about.corrvalue ?? []).filter(
    (v) => v?.title || v?.shortDesc,
  );

  return (
    <Shell>
      {about.corrvalueTitle && (
        <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
          {about.corrvalueTitle}
        </p>
      )}
      {about.corrvalueSubTitle && (
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          {about.corrvalueSubTitle}
        </h2>
      )}

      {/* Values grid */}
      {values.length > 0 && (
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <div
              key={`${v.title}-${i}`}
              className="group border-b border-slate-200 py-10 last:border-b-0 sm:pr-8 lg:nth-[n+5]:border-b-0"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-800 shadow-sm ring-1 ring-slate-200 transition-colors duration-300 group-hover:bg-[#0a1f5c] group-hover:text-white">
                <ValueIcon icon={v.icon} />
              </span>

              <h3 className="mt-6 text-base font-medium text-slate-900">
                {v.title}
              </h3>
              <p className="mt-3 max-w-[16rem] text-xs leading-relaxed text-slate-500">
                {v.shortDesc}
              </p>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
};

export default CoreValue;
