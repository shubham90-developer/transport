"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { FiArrowRight, FiChevronDown, FiMenu, FiX } from "react-icons/fi";
import {
  FaBuilding,
  FaFacebookF,
  FaIndustry,
  FaInstagram,
  FaLinkedinIn,
  FaShieldAlt,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import Logo from "./Logo";
import ThemeBtnOne from "./ThemeBtn";
import { useGetSettingsQuery } from "@/store/settingApi";
import { useGetServicesQuery } from "@/store/servicesApi";
import { useGetIndustriesWeServeQuery } from "@/store/IndustriesWeServeApi";

/* ----------------------------- Types & data ----------------------------- */

type SubItem = {
  id: string; // unique React key (several items can share one href)
  label: string;
  href: string;
  desc: string;
  img?: string; // card photo from the API
};

type NavItem = {
  label: string;
  href: string;
  children?: SubItem[];
  loading?: boolean;
  viewAll?: string;
  intro?: { title: string; text: string };
  fallbackIcon?: IconType;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Our Services",
    href: "/services",
    viewAll: "View all services",
    fallbackIcon: FaShieldAlt,
    intro: {
      title: "Our Services",
      text: "End-to-end facility solutions delivered by trained, verified professionals.",
    },
  },
  {
    label: "Our Firms",
    href: "/industries",
    viewAll: "View all Firms",
    fallbackIcon: FaIndustry,
    intro: {
      title: "Industries We Serve",
      text: "Tailored teams and processes for the unique needs of every sector.",
    },
  },
  { label: "Our Clients", href: "/clients" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
];

// One item inside IIndustriesWeServe.industries[]
type IndustryLike = {
  _id?: string;
  title?: string;
  subTitle?: string;
  img?: string;
};

// industry cards open the listing page, not a details page
const INDUSTRIES_ROUTE = "/industries";

const industryToItem = (i: IndustryLike, fallbackId: string): SubItem => ({
  id: i._id ?? fallbackId,
  label: i.title ?? "Industry",
  href: INDUSTRIES_ROUTE,
  desc: i.subTitle ?? "",
  img: i.img,
});

/* ----------------------------- Helpers ----------------------------- */

const isActivePath = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

const whatsAppHref = (v: string) =>
  /^https?:\/\//i.test(v) ? v : `https://wa.me/${v.replace(/\D/g, "")}`;

const pillBase =
  "rounded-full px-3 xl:px-4 py-2 text-sm font-semibold transition-all duration-200";
const pillActive = "bg-black text-sky-400 shadow-md shadow-black/25";
const pillIdle = "text-slate-800 hover:bg-blue-50 hover:text-[#0b3fc7]";

const ctaClass =
  "rounded-full bg-blue-900 font-serif font-semibold text-nowrap text-white shadow-lg shadow-amber-400/30 transition-all hover:-translate-y-0.5 hover:bg-amber-300";

/* ----------------------------- Desktop mega menu ----------------------------- */

const DesktopDropdown = ({
  item,
  pathname,
}: {
  item: NavItem;
  pathname: string;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = isActivePath(pathname, item.href);

  // close when the route changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    // NOT "relative": the panel positions against the sticky header,
    // so it is always centered and never overflows the viewport.
    <div
      ref={ref}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={(e) => (e.detail === 0 ? setOpen((v) => !v) : setOpen(true))}
        className={`${pillBase} flex items-center gap-1 ${
          active ? pillActive : open ? "bg-blue-50 text-[#0b3fc7]" : pillIdle
        }`}
      >
        {item.label}
        <FiChevronDown
          size={14}
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`absolute left-1/2 top-full z-50 w-[min(1020px,calc(100vw-2rem))] -translate-x-1/2 pt-0 transition-all duration-300 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-3 opacity-0"
        }`}
      >
        <div className="overflow-hidden rounded-3xl bg-white p-6 shadow-2xl shadow-slate-900/15 ring-1 ring-slate-900/5">
          {/* ---------- Header ---------- */}
          <div className="mb-5 flex items-end justify-between gap-6">
            {item.intro && (
              <div>
                <span className="mb-2 inline-block h-1 w-10 rounded-full bg-amber-400" />
                <h3 className="font-serif text-2xl font-bold text-[#0a1f52]">
                  {item.intro.title}
                </h3>
                <p className="mt-1 max-w-md text-sm text-slate-500">
                  {item.intro.text}
                </p>
              </div>
            )}
            {item.viewAll && (
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-blue-50 px-5 py-2.5 text-sm font-semibold text-[#0b3fc7] transition-colors hover:bg-[#0b3fc7] hover:text-white"
              >
                {item.viewAll}
                <FiArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>
            )}
          </div>

          {/* ---------- cards: 3 x 2 ---------- */}
          <div className="grid grid-cols-3 gap-4" aria-busy={item.loading}>
            {item.loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-44 animate-pulse rounded-2xl bg-slate-200"
                  />
                ))
              : item.children?.map(({ id, label, href, desc, img }) => {
                  const childActive =
                    href !== item.href && isActivePath(pathname, href);
                  return (
                    <Link
                      key={id}
                      href={href}
                      onClick={() => setOpen(false)}
                      tabIndex={open ? 0 : -1}
                      className={`group relative isolate flex h-44 overflow-hidden rounded-2xl bg-linear-to-br from-sky-600 to-blue-900 shadow-sm ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/20 ${
                        childActive
                          ? "ring-2 ring-amber-400"
                          : "ring-slate-900/5"
                      }`}
                    >
                      {img && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        />
                      )}

                      {/* gradient: darker at the bottom for text, blue tint on hover */}
                      <div className="absolute inset-0 bg-linear-to-t from-[#06163f]/95 via-[#06163f]/40 to-[#06163f]/10 transition-colors duration-300" />
                      <div className="absolute inset-0 bg-[#0b3fc7]/0 transition-colors duration-300 group-hover:bg-[#0b3fc7]/25" />

                      {/* arrow bubble */}
                      <span className="absolute right-4 top-4 flex h-9 w-9 -translate-y-1 items-center justify-center rounded-full bg-white text-[#0b3fc7] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        <FiArrowRight size={16} className="-rotate-45" />
                      </span>

                      {/* text */}
                      <div className="relative mt-auto w-full p-4">
                        <h4 className="font-serif text-lg font-bold leading-tight text-white">
                          {label}
                        </h4>
                        {desc && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-white/75">
                            {desc}
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ----------------------------- Mobile accordion ----------------------------- */

const MobileAccordion = ({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate: () => void;
}) => {
  const [open, setOpen] = useState(false);
  const active = isActivePath(pathname, item.href);
  const Fallback = item.fallbackIcon ?? FaBuilding;

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-base font-semibold transition-colors ${
          active ? "bg-black text-sky-400" : "text-slate-800 hover:bg-slate-50"
        }`}
      >
        {item.label}
        <FiChevronDown
          size={18}
          className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`grid transition-[grid-template-rows,visibility] duration-300 ease-out ${
          open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="mt-2 px-1 pb-2">
            <div className="grid grid-cols-2 gap-2" aria-busy={item.loading}>
              {item.loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-24 animate-pulse rounded-xl bg-slate-200"
                    />
                  ))
                : item.children?.map(({ id, label, href, desc, img }) => {
                    const childActive =
                      href !== item.href && isActivePath(pathname, href);
                    return (
                      <Link
                        key={id}
                        href={href}
                        onClick={onNavigate}
                        className={`group flex flex-col overflow-hidden rounded-xl border transition-colors ${
                          childActive
                            ? "border-blue-200 bg-blue-50"
                            : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
                        }`}
                      >
                        {/* photo; the icon behind it shows if there is no photo */}
                        <span className="relative flex h-20 w-full shrink-0 items-center justify-center bg-blue-50 text-[#0b3fc7] sm:h-24">
                          <Fallback size={22} />
                          {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={img}
                              src={img}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                              className="absolute inset-0 h-full w-full bg-white object-cover"
                            />
                          )}
                        </span>
                        <span className="block p-2.5">
                          <span className="block text-[13px] font-semibold leading-snug text-slate-900">
                            {label}
                          </span>
                          {desc && (
                            <span className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                              {desc}
                            </span>
                          )}
                        </span>
                      </Link>
                    );
                  })}
            </div>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm font-semibold text-[#0b3fc7] transition-colors hover:bg-blue-50"
            >
              {item.viewAll}
              <FiArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ----------------------------- Navbar ----------------------------- */

const Navbar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // render API-driven parts only after mount → server HTML === first client render
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // api
  const { data: settingsData } = useGetSettingsQuery();
  const { data: servicesData = [], isLoading: servicesQueryLoading } =
    useGetServicesQuery();
  const { data: industriesData = [], isLoading: industriesQueryLoading } =
    useGetIndustriesWeServeQuery();

  const settings = mounted ? settingsData : undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const services = mounted ? servicesData : [];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const industries = mounted ? industriesData : [];
  const loadingServices = !mounted || servicesQueryLoading;
  const loadingIndustries = !mounted || industriesQueryLoading;

  /* ---------- nav items: Services & Industries come from the API ---------- */
  const navItems = useMemo<NavItem[]>(() => {
    const serviceChildren: SubItem[] = services.slice(0, 6).map((s) => ({
      id: s._id,
      label: s.title,
      href: `/services/${encodeURIComponent(s.title)}/${s._id}`,
      desc: s.subtitle,
      img: s.img,
    }));

    // the API returns documents; the real cards live in doc.industries[]
    const industryChildren: SubItem[] = industries
      .flatMap((doc) =>
        (doc.industries ?? []).map((ind: IndustryLike, index: number) =>
          industryToItem(ind, `${doc._id}-${index}`),
        ),
      )
      .slice(0, 6);

    return NAV_ITEMS.map((item) => {
      if (item.href === "/services")
        return { ...item, children: serviceChildren, loading: loadingServices };
      if (item.href === "/industries")
        return {
          ...item,
          children: industryChildren,
          loading: loadingIndustries,
        };
      return item;
    });
  }, [services, industries, loadingServices, loadingIndustries]);

  /* ---------- socials (drawer) – only the ones filled in settings ---------- */
  type Social = { label: string; href?: string; Icon: IconType };
  const socials = (
    [
      { label: "Facebook", href: settings?.facebook, Icon: FaFacebookF },
      { label: "Instagram", href: settings?.instagram, Icon: FaInstagram },
      { label: "LinkedIn", href: settings?.linkedin, Icon: FaLinkedinIn },
      { label: "YouTube", href: settings?.youtube, Icon: FaYoutube },
      {
        label: "WhatsApp",
        href: settings?.whatsApp ? whatsAppHref(settings.whatsApp) : undefined,
        Icon: FaWhatsapp,
      },
    ] as Social[]
  ).filter((s): s is Social & { href: string } => Boolean(s.href));

  // shadow after scrolling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  // close on desktop resize
  useEffect(() => {
    const onResize = () => window.innerWidth >= 1024 && setMobileOpen(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // close mobile menu on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // lock page scroll while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // a menu is a dropdown while loading or when it has items; otherwise a plain link
  const hasDropdown = (item: NavItem) =>
    item.loading || (item.children?.length ?? 0) > 0;

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-white/85 backdrop-blur-xl transition-shadow duration-300 ${
          scrolled ? "shadow-lg shadow-slate-900/5" : "shadow-none"
        }`}
      >
        <div className="mx-auto flex h-18 max-w-screen-2xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="shrink-0">
            <Logo />
          </div>

          {/* Desktop nav */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {navItems.map((item) =>
              hasDropdown(item) ? (
                <DesktopDropdown
                  key={item.label}
                  item={item}
                  pathname={pathname}
                />
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={
                    isActivePath(pathname, item.href) ? "page" : undefined
                  }
                  className={`${pillBase} ${
                    isActivePath(pathname, item.href) ? pillActive : pillIdle
                  }`}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2">
            {/* CTA: desktop only (it lives inside the mobile drawer on small screens) */}
            <div className="hidden lg:block">
              <ThemeBtnOne
                text="Enquiry Now"
                url="/contact"
                className={`${ctaClass} px-6 py-3`}
                icon={<FiArrowRight size={18} />}
              />
            </div>

            {/* Mobile toggle */}
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[#0a1f52] transition-colors hover:bg-blue-50 lg:hidden"
            >
              <FiMenu size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Backdrop (mobile/tablet only).
          Sibling of <header> on purpose: header's backdrop-blur would make
          fixed children position relative to the header, not the viewport. */}
      <div
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-60 bg-slate-900/50 backdrop-blur-[2px] transition-[opacity,visibility] duration-500 ease-out motion-reduce:transition-none lg:hidden ${
          mobileOpen
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        }`}
      />

      {/* Slide-in drawer (mobile/tablet only) */}
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 right-0 z-70 flex w-[85%] max-w-sm flex-col bg-white shadow-2xl will-change-transform transition-[transform,visibility] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none lg:hidden ${
          mobileOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        {/* Drawer header */}
        <div className="flex h-18 shrink-0 items-center justify-between border-b border-slate-100 px-4">
          <Logo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#0a1f52] transition-colors hover:bg-blue-50"
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain px-4 py-4">
          {navItems.map((item, i) => (
            // each row fades/slides in slightly after the previous one
            <div
              key={item.label}
              style={{
                transitionDelay: mobileOpen ? `${120 + i * 45}ms` : "0ms",
              }}
              className={`transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                mobileOpen
                  ? "translate-x-0 opacity-100"
                  : "translate-x-4 opacity-0"
              }`}
            >
              {hasDropdown(item) ? (
                <MobileAccordion
                  item={item}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                />
              ) : (
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block rounded-xl px-4 py-3 text-base font-semibold transition-colors ${
                    isActivePath(pathname, item.href)
                      ? "bg-black text-sky-400"
                      : "text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              )}
            </div>
          ))}
        </nav>

        {/* CTA + social icons pinned at bottom */}
        <div className="shrink-0 space-y-4 border-t border-slate-100 p-4">
          <ThemeBtnOne
            text="Get a Quote"
            url="/contact"
            className={`${ctaClass} flex w-full items-center justify-center px-5 py-3`}
            icon={<FiArrowRight size={18} />}
          />

          {socials.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              {socials.map(({ label, href, Icon }) => (
                <Link
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#0b3fc7] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0b3fc7] hover:text-white"
                >
                  <Icon size={16} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Navbar;
