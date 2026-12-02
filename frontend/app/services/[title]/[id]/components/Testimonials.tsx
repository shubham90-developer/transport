"use client";

import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { LuArrowLeft, LuArrowRight, LuQuote, LuStar } from "react-icons/lu";

import "swiper/css";
import "swiper/css/pagination";
import { useGetTestimonialsQuery } from "@/store/testimonialsApi";

const arrowBtn =
  "flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0a1f5c] shadow-sm transition hover:border-[#0a1f5c] hover:bg-[#0a1f5c] hover:text-amber-400 disabled:pointer-events-none disabled:opacity-50";

/* ---------- skeleton card ---------- */
const TestimonialSkeleton = () => (
  <div className="flex h-full animate-pulse flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
    <div className="h-12 w-12 rounded-2xl bg-slate-200" />

    <div className="mt-5 flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="h-4 w-4 rounded bg-slate-200" />
      ))}
    </div>

    <div className="mt-4 flex-1 space-y-3">
      <div className="h-3 w-full rounded bg-slate-200" />
      <div className="h-3 w-full rounded bg-slate-200" />
      <div className="h-3 w-5/6 rounded bg-slate-200" />
      <div className="h-3 w-2/3 rounded bg-slate-200" />
    </div>

    <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
      <div className="h-11 w-11 rounded-full bg-slate-200" />
      <div className="space-y-2">
        <div className="h-3 w-28 rounded bg-slate-200" />
        <div className="h-3 w-20 rounded bg-slate-200" />
      </div>
    </div>
  </div>
);

const SkeletonGrid = () => (
  <div className="mt-12 grid gap-6 pb-14 pt-3 md:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 3 }).map((_, i) => (
      <div
        key={i}
        className={
          i === 1 ? "hidden md:block" : i === 2 ? "hidden lg:block" : ""
        }
      >
        <TestimonialSkeleton />
      </div>
    ))}
  </div>
);

const Testimonials = () => {
  const swiper = useRef<SwiperType | null>(null);
  const {
    data: testimonials = [],
    isLoading,
    isError,
  } = useGetTestimonialsQuery();

  // nothing to show once loaded → hide the whole section
  if (!isLoading && (isError || testimonials.length === 0)) return null;

  const canLoop = testimonials.length > 3;

  return (
    <section className="relative overflow-hidden bg-slate-50 py-16 sm:py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading + arrows */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-widest text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              Testimonials
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-4xl">
              What our clients say
            </h2>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Previous"
              disabled={isLoading}
              onClick={() => swiper.current?.slidePrev()}
              className={arrowBtn}
            >
              <LuArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next"
              disabled={isLoading}
              onClick={() => swiper.current?.slideNext()}
              className={arrowBtn}
            >
              <LuArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* slider / skeleton */}
        {isLoading ? (
          <SkeletonGrid />
        ) : (
          <Swiper
            key={testimonials.length} // re-init when data length changes (loop on/off)
            modules={[Autoplay, Pagination]}
            onSwiper={(s) => (swiper.current = s)}
            loop={canLoop}
            grabCursor
            spaceBetween={24}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            autoplay={{
              delay: 4500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            pagination={{ clickable: true }}
            className="mt-12! pb-14! pt-3!"
            style={
              {
                "--swiper-pagination-color": "#0a1f5c",
                "--swiper-pagination-bullet-inactive-color": "#94a3b8",
              } as React.CSSProperties
            }
          >
            {testimonials.map((t) => {
              const rating = Math.min(5, Math.max(0, Number(t.rating) || 0));

              return (
                <SwiperSlide key={t._id} className="h-auto!">
                  <figure className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0a1f5c] text-amber-400">
                      <LuQuote className="h-5 w-5" />
                    </span>

                    <div
                      className="mt-5 flex gap-1"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, s) => (
                        <LuStar
                          key={s}
                          className={`h-4 w-4 ${
                            s < rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    <blockquote className="mt-4 flex-1 leading-relaxed text-slate-600">
                      {t.desc}
                    </blockquote>

                    <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                      {t.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={t.img}
                          alt={t.clientName}
                          loading="lazy"
                          className="h-11 w-11 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linear-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white">
                          {t.clientName?.[0]?.toUpperCase()}
                        </span>
                      )}
                      <span>
                        <span className="block text-sm font-semibold text-slate-900">
                          {t.clientName}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {t.designation}
                        </span>
                      </span>
                    </figcaption>
                  </figure>
                </SwiperSlide>
              );
            })}
          </Swiper>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
