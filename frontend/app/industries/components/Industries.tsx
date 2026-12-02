"use client";

import { useGetIndustriesWeServeQuery } from "@/store/IndustriesWeServeApi";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { BsArrowUpRight } from "react-icons/bs";
import {
  LuBedDouble,
  LuBuilding2,
  LuFactory,
  LuGraduationCap,
  LuHeartPulse,
  LuShoppingBag,
} from "react-icons/lu";

// The API has no icon field, so icons rotate by card position.
const icons: IconType[] = [
  LuBuilding2,
  LuHeartPulse,
  LuGraduationCap,
  LuFactory,
  LuShoppingBag,
  LuBedDouble,
];

const Industries = () => {
  const { data, isLoading, isError } = useGetIndustriesWeServeQuery();

  // server and first client render must match, so show the skeleton until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  const loading = !mounted || isLoading;

  // the API returns an array; the section content lives in the first document
  const section = data?.[0];
  const industries = section?.industries ?? [];

  if (!loading && (isError || industries.length === 0)) return null;

  return (
    <section className="bg-slate-50 py-16 sm:py-24">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <div className="mx-auto max-w-2xl text-center">
          {loading ? (
            <div className="mx-auto space-y-4 animate-pulse">
              <div className="mx-auto h-4 w-40 rounded bg-slate-200" />
              <div className="mx-auto h-10 w-full rounded bg-slate-200" />
              <div className="mx-auto h-4 w-3/4 rounded bg-slate-200" />
            </div>
          ) : (
            <>
              <p className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
                {section?.subtitle}
                <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
                {section?.title}
              </h2>
              {(section?.shortdesc || section?.titleDesc) && (
                <p className="mt-4 text-slate-500">
                  {section?.shortdesc || section?.titleDesc}
                </p>
              )}
            </>
          )}
        </div>

        {/* cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white"
                >
                  <div className="aspect-4/3 bg-slate-200" />
                  <div className="space-y-3 px-6 pb-6 pt-9">
                    <div className="h-5 w-2/3 rounded bg-slate-200" />
                    <div className="h-4 w-1/2 rounded bg-slate-200" />
                  </div>
                </div>
              ))
            : industries.map((item, index) => {
                const Icon = icons[index % icons.length];

                return (
                  <div
                    key={item._id ?? `${item.title}-${index}`}
                    className="group overflow-hidden rounded-3xl border border-slate-200 bg-white outline-none transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10 focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    {/* image (gradient shows if the photo is missing) */}
                    <div className="relative aspect-4/3 overflow-hidden bg-linear-to-br from-sky-600 to-blue-800">
                      {item.img && (
                        <div
                          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                          style={{ backgroundImage: `url(${item.img})` }}
                        />
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-slate-950/40 to-transparent" />
                    </div>

                    {/* body */}
                    <div className="relative px-6 pb-6 pt-9">
                      <span className="absolute -top-7 left-6 flex h-14 w-14 items-center justify-center rounded-2xl border-4 border-white bg-[#0a1f5c] text-amber-400 shadow-lg transition-transform duration-300 group-hover:-rotate-6">
                        <Icon className="h-6 w-6" />
                      </span>

                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {item.subTitle}
                          </p>
                        </div>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#0a1f5c] transition group-hover:rotate-45 group-hover:bg-amber-400 motion-reduce:transition-none">
                          <BsArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </section>
  );
};

export default Industries;
