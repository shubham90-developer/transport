"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiImage,
  FiPlay,
  FiVideo,
  FiX,
} from "react-icons/fi";
import { useGetGalleryQuery } from "@/store/galleryApi";

/* ----------------------------- Types ----------------------------- */

type MediaItem = {
  id: string;
  type: "image" | "video";
  src: string;
};

type TabKey = "images" | "videos";

const TABS: { key: TabKey; label: string; Icon: typeof FiImage }[] = [
  { key: "images", label: "Images", Icon: FiImage },
  { key: "videos", label: "Videos", Icon: FiVideo },
];

const labelOf = (item: MediaItem, index: number) =>
  `${item.type === "image" ? "Photo" : "Video"} ${index + 1}`;

/* ----------------------------- Lightbox ----------------------------- */

const Lightbox = ({
  items,
  index,
  onClose,
  onChange,
}: {
  items: MediaItem[];
  index: number;
  onClose: () => void;
  onChange: (i: number) => void;
}) => {
  const touchStartX = useRef<number | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const item = items[index];

  const prev = useCallback(
    () => onChange((index - 1 + items.length) % items.length),
    [index, items.length, onChange],
  );
  const next = useCallback(
    () => onChange((index + 1) % items.length),
    [index, items.length, onChange],
  );

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  // lock page scroll
  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
    };
  }, []);

  // keep the active thumbnail in view
  useEffect(() => {
    thumbRefs.current[index]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [index]);

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) (dx > 0 ? prev : next)();
  };

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gallery viewer"
      className="fixed inset-0 z-100 flex flex-col bg-black/95 backdrop-blur-sm"
    >
      {/* top bar */}
      <div className="flex shrink-0 items-center justify-between px-4 py-3 text-white sm:px-6">
        <div className="min-w-0">
          <p className="truncate font-serif text-base font-semibold sm:text-lg">
            {labelOf(item, index)}
          </p>
          <p className="text-xs text-white/60">
            {index + 1} / {items.length}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-amber-400 hover:text-slate-900"
        >
          <FiX size={22} />
        </button>
      </div>

      {/* stage */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        {items.length > 1 && (
          <button
            type="button"
            aria-label="Previous"
            onClick={prev}
            className="absolute left-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-sky-400 hover:text-black sm:left-4"
          >
            <FiChevronLeft size={26} />
          </button>
        )}

        {/* key forces a fresh element, so a video stops when you slide away */}
        <div
          key={item.id}
          className="flex h-full w-full animate-[fadeIn_0.35s_ease-out] items-center justify-center"
        >
          {item.type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.src}
              alt={labelOf(item, index)}
              className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
              draggable={false}
            />
          ) : (
            <video
              src={item.src}
              controls
              autoPlay
              playsInline
              className="max-h-full max-w-full rounded-lg bg-black shadow-2xl"
            />
          )}
        </div>

        {items.length > 1 && (
          <button
            type="button"
            aria-label="Next"
            onClick={next}
            className="absolute right-2 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-sky-400 hover:text-black sm:right-4"
          >
            <FiChevronRight size={26} />
          </button>
        )}
      </div>

      {/* thumbnails */}
      <div className="shrink-0 overflow-x-auto px-4 py-4">
        <div className="mx-auto flex w-max gap-2">
          {items.map((it, i) => (
            <button
              key={it.id}
              ref={(el) => {
                thumbRefs.current[i] = el;
              }}
              type="button"
              aria-label={`Go to ${labelOf(it, i)}`}
              onClick={() => onChange(i)}
              className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition-all duration-200 sm:h-16 sm:w-24 ${
                i === index
                  ? "opacity-100 ring-amber-400"
                  : "opacity-50 ring-transparent hover:opacity-90"
              }`}
            >
              {it.type === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={it.src}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-slate-800 text-white">
                  <FiPlay size={18} />
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <style>{`@keyframes fadeIn{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}`}</style>
    </div>
  );
};

/* ----------------------------- Gallery ----------------------------- */

const Gallery = () => {
  const [tab, setTab] = useState<TabKey>("images");
  const [active, setActive] = useState<number | null>(null);

  // only active items are shown on the public site
  const {
    data: gallery = [],
    isLoading,
    isError,
    refetch,
  } = useGetGalleryQuery({ status: "active" });

  // one document can hold an image, a video, or both
  const { images, videos } = useMemo(() => {
    const images: MediaItem[] = [];
    const videos: MediaItem[] = [];
    gallery.forEach((g) => {
      if (g.img) images.push({ id: `${g._id}-img`, type: "image", src: g.img });
      if (g.video)
        videos.push({ id: `${g._id}-video`, type: "video", src: g.video });
    });
    return { images, videos };
  }, [gallery]);

  const items = tab === "images" ? images : videos;

  const switchTab = (key: TabKey) => {
    setTab(key);
    setActive(null);
  };

  const counts: Record<TabKey, number> = {
    images: images.length,
    videos: videos.length,
  };

  return (
    <section className="bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6">
        {/* heading */}
        <div className="mb-10 text-center">
          <span className="mx-auto mb-3 inline-block h-1 w-12 rounded-full bg-amber-400" />
          <h2 className="font-serif text-3xl font-bold text-[#0a1f52] sm:text-4xl">
            Our Gallery
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500 sm:text-base">
            A closer look at our fleet, our team and our work on the road.
          </p>
        </div>

        {/* tabs */}
        <div
          role="tablist"
          aria-label="Gallery type"
          className="mx-auto mb-10 flex w-fit gap-1 rounded-full bg-white p-1.5 shadow-md ring-1 ring-slate-900/5"
        >
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={tab === key}
              onClick={() => switchTab(key)}
              className={`flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-200 ${
                tab === key
                  ? "bg-black text-sky-400 shadow-md shadow-black/25"
                  : "text-slate-800 hover:bg-blue-50 hover:text-[#0b3fc7]"
              }`}
            >
              <Icon size={16} />
              {label}
              {!isLoading && !isError && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    tab === key
                      ? "bg-white/15 text-sky-300"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {counts[key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* content */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            aria-busy="true"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="aspect-4/3 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
            <p className="text-slate-600">
              We couldn&rsquo;t load the gallery right now.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-sky-400 transition-colors hover:bg-slate-800"
            >
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <p className="py-16 text-center text-slate-500">
            No {tab === "images" ? "images" : "videos"} yet.
          </p>
        ) : (
          <div
            key={tab}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {items.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Open ${labelOf(m, i)}`}
                className="group relative aspect-4/3 overflow-hidden rounded-2xl bg-slate-200 shadow-sm ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/20"
              >
                {m.type === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.src}
                    alt={labelOf(m, i)}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                ) : (
                  <video
                    src={`${m.src}#t=0.5`}
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />
                )}

                <div className="absolute inset-0 bg-[#06163f]/0 transition-colors duration-300 group-hover:bg-[#06163f]/30" />

                {m.type === "video" && (
                  <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b3fc7] shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:bg-amber-400 group-hover:text-slate-900">
                    <FiPlay size={22} className="ml-0.5" />
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* full-screen slider */}
      {active !== null && items.length > 0 && (
        <Lightbox
          items={items}
          index={Math.min(active, items.length - 1)}
          onClose={() => setActive(null)}
          onChange={setActive}
        />
      )}
    </section>
  );
};

export default Gallery;
