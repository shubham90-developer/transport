"use client";

import { useGetServiceByIdQuery } from "@/store/servicesApi";
import { useParams } from "next/navigation";

/* ---------- skeleton ---------- */
const PlacesSkeleton = () => (
  <section
    className="mx-auto max-w-4xl animate-pulse px-4 py-16 text-center sm:px-6 sm:py-24"
    aria-busy="true"
  >
    <div className="mx-auto h-3 w-40 rounded bg-slate-200" />
    <div className="mx-auto mt-4 h-8 w-4/5 rounded bg-slate-200" />

    <div className="mt-8 flex flex-wrap justify-center gap-3">
      {[28, 24, 24, 36, 20, 36, 40, 28].map((w, i) => (
        <div
          key={i}
          className="h-9 rounded-full bg-slate-200"
          style={{ width: `${w * 4}px` }}
        />
      ))}
    </div>
  </section>
);

const Places = () => {
  const params = useParams<{ id?: string }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data: service, isLoading } = useGetServiceByIdQuery(id as string, {
    skip: !id,
  });

  if (isLoading) return <PlacesSkeleton />;

  const places = service?.places ?? [];

  // loaded but nothing to show (or request failed) → hide the section
  if (!service || places.length === 0) return null;

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
      {service.placeTitle && (
        <p className="flex items-center justify-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
          {service.placeTitle}
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
        </p>
      )}
      {service.placeSubTitle && (
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          {service.placeSubTitle}
        </h2>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {places.map((p, i) => (
          <span
            key={`${p.title}-${i}`}
            className="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          >
            {p.title}
          </span>
        ))}
      </div>
    </section>
  );
};

export default Places;
