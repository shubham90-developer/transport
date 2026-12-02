/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  geoCentroid,
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature, mesh } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import {
  BsArrowRight,
  BsBank2,
  BsBuilding,
  BsGeoAltFill,
  BsTelephone,
} from "react-icons/bs";
import { useGetGlobalFootprintQuery } from "@/store/globalFootprintApi";
import type { IGlobalFootprint } from "@/store/globalFootprintApi";

type Market = {
  id: string;
  country: string;
  note: string; // short line in the list
  city: string;
  role: string;
  image: string;
  about: string;
  coords: [number, number] | null; // [lat, lng], found from the country name
  isHQ: boolean;
  Icon: React.ElementType;
};

/* ---------- map data (computed once) ---------- */
const topo = worldData as any;
const land = feature(topo, topo.objects.land) as any;
const countryFeatures = (feature(topo, topo.objects.countries) as any)
  .features as any[];
const borders = mesh(topo, topo.objects.countries, (a: any, b: any) => a !== b);
const graticule = geoGraticule10();

/* ---------- country name -> [lat, lng] (centre of the country) ---------- */
const ALIASES: Record<string, string> = {
  uae: "united arab emirates",
  usa: "united states of america",
  "united states": "united states of america",
  us: "united states of america",
  uk: "united kingdom",
  ksa: "saudi arabia",
  "south korea": "south korea",
  russia: "russia",
};

const norm = (s: string) => s.trim().toLowerCase();

const centroidCache = new Map<string, [number, number] | null>();

const findCoords = (
  country: string,
  location: string,
): [number, number] | null => {
  // try the country first, then the last part of "City, Country"
  const candidates = [country, location.split(",").pop() ?? ""]
    .map(norm)
    .filter(Boolean);

  for (const raw of candidates) {
    const name = ALIASES[raw] ?? raw;
    if (centroidCache.has(name)) {
      const hit = centroidCache.get(name) ?? null;
      if (hit) return hit;
      continue;
    }
    const f = countryFeatures.find(
      (c) => norm(c.properties?.name ?? "") === name,
    );
    if (f) {
      const [lng, lat] = geoCentroid(f);
      const out: [number, number] = [lat, lng];
      centroidCache.set(name, out);
      return out;
    }
    centroidCache.set(name, null);
  }
  return null;
};

const toMarkets = (data: IGlobalFootprint[] | undefined): Market[] =>
  (data ?? [])
    .filter((d) => d.country && !(d as { isDeleted?: boolean }).isDeleted)
    .map((d) => {
      const isHQ = /headquarter/i.test(d.headquarters ?? "");
      return {
        id: d._id,
        country: d.country,
        note: d.headquarters || d.location || "",
        city: d.location || d.country,
        role: d.headquarters || "",
        image: d.img || "",
        about: d.ofcDesc || "",
        coords: findCoords(d.country, d.location ?? ""),
        isHQ,
        Icon: isHQ ? BsBank2 : BsBuilding,
      };
    });

const SIZE = 1000; // internal canvas resolution
const RADIUS = 470; // globe radius inside the canvas
const ROT_LIMIT = 70; // max vertical tilt in degrees
const SPIN = 0.15; // degrees per frame (~60fps)

// rotation that puts a [lat, lng] in the centre of the globe
const centerOn = (coords: [number, number] | null) => {
  const [lat, lng] = coords ?? [20, 0];
  return {
    x: -lng,
    y: Math.max(-ROT_LIMIT, Math.min(ROT_LIMIT, -lat)),
  };
};

/* Draggable, auto-rotating globe */
const Globe = ({ markets, active }: { markets: Market[]; active: number }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const state = useRef({
    rot: centerOn(markets[active]?.coords ?? null),
    vel: { x: 0, y: 0 },
    target: null as { x: number; y: number } | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastMove: 0,
    idleUntil: 0,
  });

  // fly to a market when it is picked from the list
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const coords = markets[active]?.coords;
    if (!coords) return;
    const s = state.current;
    s.target = centerOn(coords);
    s.vel = { x: 0, y: 0 };
  }, [active, markets]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const spin = reduceMotion ? 0.01 : SPIN;

    const projection = geoOrthographic()
      .scale(RADIUS)
      .translate([SIZE / 2, SIZE / 2])
      .clipAngle(90)
      .precision(0.5);
    const path = geoPath(projection, ctx);

    // great-circle arcs from the headquarters to every other market
    const placed = markets.filter((m) => m.coords);
    const hq = placed.find((m) => m.isHQ) ?? placed[0];
    const arcs = hq
      ? placed
          .filter((m) => m !== hq)
          .map((m) => {
            const interp = geoInterpolate(
              [hq.coords![1], hq.coords![0]],
              [m.coords![1], m.coords![0]],
            );
            return {
              type: "LineString" as const,
              coordinates: Array.from({ length: 65 }, (_, i) => interp(i / 64)),
            };
          })
      : [];

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => (visible = entry.isIntersecting),
    );
    observer.observe(canvas);

    const draw = () => {
      const { rot } = state.current;
      projection.rotate([rot.x, rot.y, 0]);
      ctx.clearRect(0, 0, SIZE, SIZE);

      // ocean
      const ocean = ctx.createLinearGradient(0, 0, 0, SIZE);
      ocean.addColorStop(0, "#c7d2f5");
      ocean.addColorStop(1, "#aeb9dd");
      ctx.beginPath();
      path({ type: "Sphere" } as any);
      ctx.fillStyle = ocean;
      ctx.fill();

      // graticule
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = "rgba(10,31,92,0.10)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // land
      const landFill = ctx.createLinearGradient(0, 0, 0, SIZE);
      landFill.addColorStop(0, "#8394d6");
      landFill.addColorStop(1, "#7283c4");
      ctx.beginPath();
      path(land);
      ctx.fillStyle = landFill;
      ctx.fill();

      // country borders
      ctx.beginPath();
      path(borders);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // arcs
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = "#f5b50a";
      ctx.lineWidth = 3;
      arcs.forEach((arc) => {
        ctx.beginPath();
        path(arc);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // soft shading toward the edge for depth
      ctx.save();
      ctx.beginPath();
      path({ type: "Sphere" } as any);
      ctx.clip();
      const shade = ctx.createRadialGradient(
        SIZE * 0.42,
        SIZE * 0.38,
        RADIUS * 0.3,
        SIZE / 2,
        SIZE / 2,
        RADIUS,
      );
      shade.addColorStop(0, "rgba(255,255,255,0.12)");
      shade.addColorStop(1, "rgba(10,31,92,0.22)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.restore();

      // position the HTML markers
      const center: [number, number] = [-rot.x, -rot.y];
      markets.forEach((m, i) => {
        const el = markerRefs.current[i];
        if (!el) return;
        if (!m.coords) {
          el.style.opacity = "0";
          return;
        }
        const lngLat: [number, number] = [m.coords[1], m.coords[0]];
        const p = projection(lngLat);
        const front = geoDistance(lngLat, center) < 1.45;
        if (!p || !front) {
          el.style.opacity = "0";
          return;
        }
        el.style.opacity = "1";
        el.style.left = `${(p[0] / SIZE) * 100}%`;
        el.style.top = `${(p[1] / SIZE) * 100}%`;
      });
    };

    let raf = 0;
    const tick = (now: number) => {
      const s = state.current;

      if (visible) {
        if (s.target) {
          // smooth fly-to (shortest way round)
          const dx = ((s.target.x - s.rot.x + 540) % 360) - 180;
          const dy = s.target.y - s.rot.y;
          s.rot.x += dx * 0.08;
          s.rot.y += dy * 0.08;
          if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
            s.target = null;
            s.idleUntil = now + 2500;
          }
        } else if (!s.dragging) {
          if (Math.abs(s.vel.x) > 0.01 || Math.abs(s.vel.y) > 0.01) {
            // inertia after a drag
            s.rot.x += s.vel.x;
            s.rot.y += s.vel.y;
            s.vel.x *= 0.94;
            s.vel.y *= 0.94;
            s.idleUntil = now + 2500;
          } else if (now > s.idleUntil) {
            s.rot.x += spin;
          }
        }
        s.rot.y = Math.max(-ROT_LIMIT, Math.min(ROT_LIMIT, s.rot.y));
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [markets]);

  /* ---------- drag to rotate ---------- */
  const degPerPx = () => {
    const w = wrapRef.current?.getBoundingClientRect().width || 560;
    return 57.2958 / ((RADIUS / SIZE) * w); // surface follows the cursor
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current;
    s.dragging = true;
    s.target = null;
    s.vel = { x: 0, y: 0 };
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastMove = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    const k = degPerPx();
    const dx = (e.clientX - s.lastX) * k;
    const dy = (e.clientY - s.lastY) * k;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastMove = performance.now();
    s.rot.x += dx;
    s.rot.y = Math.max(-ROT_LIMIT, Math.min(ROT_LIMIT, s.rot.y - dy));
    s.vel = { x: dx, y: -dy };
  };

  const endDrag = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    // held still before release: no inertia
    if (performance.now() - s.lastMove > 80) s.vel = { x: 0, y: 0 };
    s.idleUntil = performance.now() + 2500;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const s = state.current;
    const step = 8;
    if (e.key === "ArrowLeft") s.rot.x -= step;
    else if (e.key === "ArrowRight") s.rot.x += step;
    else if (e.key === "ArrowUp") s.rot.y = Math.min(ROT_LIMIT, s.rot.y + step);
    else if (e.key === "ArrowDown")
      s.rot.y = Math.max(-ROT_LIMIT, s.rot.y - step);
    else return;
    e.preventDefault();
    s.target = null;
    s.idleUntil = performance.now() + 2500;
  };

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="Interactive globe. Drag or use the arrow keys to rotate."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className="relative mx-auto aspect-square w-full max-w-140 cursor-grab touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:cursor-grabbing"
    >
      {/* soft halo behind the globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[10%] rounded-full bg-blue-300/40 blur-3xl"
      />
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      />

      {/* markers + labels (positioned every frame by the draw loop) */}
      {markets.map((m, i) => {
        const on = i === active;
        return (
          <div
            key={m.id}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute opacity-0"
            style={{ left: "50%", top: "50%" }}
          >
            <span className="absolute top-0 left-0 block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 shadow-md ring-[3px] ring-white" />
            <span
              className={`absolute top-0 left-3 -translate-y-1/2 rounded-md px-2.5 py-1 text-[11px] font-bold whitespace-nowrap shadow-md ${
                on ? "bg-[#0a1f5c] text-white" : "bg-white text-slate-900"
              }`}
            >
              {m.country}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Skeleton ---------- */
const Bone = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} />
);

const GlobalFootprintSkeleton = () => (
  <section
    aria-busy="true"
    aria-label="Loading"
    className="w-full bg-linear-to-b from-white to-sky-50 px-4 py-12 sm:px-6 sm:py-16 lg:px-10"
  >
    <div className="mx-auto grid max-w-screen-2xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
      <div className="space-y-3">
        <Bone className="h-4 w-32" />
        <Bone className="h-8 w-full max-w-sm" />
        <Bone className="h-8 w-2/3 max-w-xs" />
        <Bone className="mt-4 h-4 w-full max-w-sm" />
        <Bone className="h-4 w-3/4 max-w-sm" />
        <div className="mt-8 space-y-2">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-3 p-2.5">
              <Bone className="h-11 w-11 rounded-full" />
              <div className="space-y-2">
                <Bone className="h-4 w-24" />
                <Bone className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto aspect-square w-full max-w-140 animate-pulse rounded-full bg-slate-200" />
      <div className="mx-auto w-full max-w-md space-y-4 rounded-3xl border border-slate-100 bg-white p-5 lg:max-w-none">
        <Bone className="h-9 w-40" />
        <Bone className="h-8 w-48" />
        <Bone className="aspect-video w-full rounded-xl" />
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-2/3" />
      </div>
    </div>
  </section>
);

/* ---------- Component ---------- */
const GlobalFootprint = () => {
  const { data, isLoading } = useGetGlobalFootprintQuery();
  const [selected, setSelected] = useState(0);

  const markets = useMemo(() => toMarkets(data), [data]);

  // section texts come from the first document
  const head = data?.find((d) => d.title || d.subtitle || d.shortdesc);

  if (isLoading) return <GlobalFootprintSkeleton />;
  if (markets.length === 0) return null;

  const active = selected < markets.length ? selected : 0;
  const m = markets[active];

  return (
    <section className="w-full bg-linear-to-b from-white to-sky-50 px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="mx-auto grid max-w-screen-2xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
        {/* Left: intro + market list */}
        <div>
          {head?.title && (
            <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
              <span className="h-0.5 w-8 rounded-full bg-amber-400" />
              {head.title}
            </p>
          )}
          {head?.subtitle && (
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
              {head.subtitle}
            </h2>
          )}
          {head?.shortdesc && (
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              {head.shortdesc}
            </p>
          )}

          <ul className="mt-8 space-y-2">
            {markets.map(({ id, country, note, Icon }, i) => {
              const on = i === active;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-pressed={on}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      on
                        ? "bg-white shadow-sm ring-1 ring-slate-900/5"
                        : "hover:bg-white/70"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
                        on
                          ? "bg-slate-800 text-white"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">
                        {country}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {note}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 pr-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <BsTelephone className="h-4 w-4" />
            </span>
            <p className="flex-1 text-xs leading-snug text-slate-500">
              <span className="block font-semibold text-slate-900">
                Can&apos;t find a location?
              </span>
              We may still be able to help.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0a1f5c] uppercase outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Contact us
              <BsArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Middle: draggable globe */}
        <Globe markets={markets} active={active} />

        {/* Right: selected market details */}
        <aside className="mx-auto w-full max-w-md rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_20px_50px_-20px_rgba(10,31,92,0.3)] lg:max-w-none">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-white">
              <m.Icon className="h-4 w-4" />
            </span>
            <h3 className="text-lg font-bold text-[#0a1f5c]">{m.country}</h3>
          </div>

          <div className="mt-4 flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <BsGeoAltFill className="h-3.5 w-3.5" />
            </span>
            <p className="text-sm leading-tight font-semibold text-slate-900">
              {m.city}
              {m.role && (
                <span className="block text-xs font-normal text-slate-500">
                  {m.role}
                </span>
              )}
            </p>
          </div>

          {m.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={m.image}
              alt={`${m.country} office`}
              loading="lazy"
              className="mt-4 aspect-video w-full rounded-xl object-cover"
            />
          )}
          {m.about && (
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              {m.about}
            </p>
          )}
        </aside>
      </div>
    </section>
  );
};

export default GlobalFootprint;
