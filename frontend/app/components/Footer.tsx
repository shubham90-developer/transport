"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

import { useGetSettingsQuery } from "@/store/settingApi";
import { useGetServicesQuery } from "@/store/servicesApi";

const BRAND = "NARODE TRANSPORT SERVICES";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "All Firms", href: "/industries" },
  { label: "Insights", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const ArrowRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const ContactIcon = ({ children }: { children: React.ReactNode }) => (
  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      {children}
    </svg>
  </span>
);

const FooterLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className="group inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white"
  >
    <span className="h-px w-0 bg-[#FFC20E] transition-all duration-300 group-hover:w-3" />
    {label}
  </Link>
);

const Bar = ({ className = "" }: { className?: string }) => (
  <span className={`block animate-pulse rounded bg-white/10 ${className}`} />
);

// whatsApp may be stored as a full link or just a number
const whatsAppHref = (v: string) =>
  /^https?:\/\//i.test(v) ? v : `https://wa.me/${v.replace(/\D/g, "")}`;

const Footer = () => {
  const { data: settingsData, isLoading: settingsLoading } =
    useGetSettingsQuery();
  const { data: servicesData = [], isLoading: servicesLoading } =
    useGetServicesQuery();

  // null on the server and on the first client render, filled in after mount
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setYear(new Date().getFullYear());
  }, []);

  // use API data only after mount, so server and first client render match
  const mounted = year !== null;
  const settings = mounted ? settingsData : undefined;
  const services = mounted ? servicesData : [];
  const loadingSettings = !mounted || settingsLoading;
  const loadingServices = !mounted || servicesLoading;

  /* ---------- socials (only the ones filled in settings) ---------- */
  const socials = [
    { label: "Facebook", href: settings?.facebook, icon: FaFacebookF },
    { label: "Instagram", href: settings?.instagram, icon: FaInstagram },
    { label: "LinkedIn", href: settings?.linkedin, icon: FaLinkedinIn },
    { label: "X", href: settings?.twitter, icon: FaXTwitter },
    { label: "YouTube", href: settings?.youtube, icon: FaYoutube },
    {
      label: "WhatsApp",
      href: settings?.whatsApp ? whatsAppHref(settings.whatsApp) : undefined,
      icon: FaWhatsapp,
    },
  ].filter((s) => s.href);

  /* ---------- contact (only the ones filled in settings) ---------- */
  // main and alternate number; empty values are skipped
  const mobiles = [settings?.mobileNo, settings?.alternateMobileNo]
    .map((n) => n?.trim())
    .filter((n): n is string => Boolean(n));
  const mail = settings?.mail;
  const address = settings?.address;

  return (
    <footer className="relative w-full overflow-hidden bg-slate-800 text-white">
      <div className="mx-auto max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        {/* Top CTA */}
        <div className="flex flex-col gap-8 border-b border-white/10 py-14 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Get in Touch | Narode Transport Services – Contact Our Team
          </h2>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <form
              action="/subscribe"
              method="post"
              className="flex w-full items-center rounded-full bg-white/10 p-1.5 ring-1 ring-white/15 focus-within:ring-white/40 sm:w-80"
            >
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                name="email"
                required
                placeholder="Your email address"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFC20E] text-slate-900 transition-colors hover:bg-[#ffd13f] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ArrowRight />
              </button>
            </form>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-3 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold transition-colors hover:bg-white hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Get a Free Quote
              <ArrowRight />
            </Link>
          </div>
        </div>

        {/* Main grid */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="inline-block text-2xl font-bold tracking-tight"
            >
              {settings?.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logo}
                  alt={BRAND}
                  className="h-12 w-auto object-contain"
                />
              ) : (
                BRAND
              )}
            </Link>

            {loadingSettings ? (
              <div className="mt-4 max-w-xs space-y-2">
                <Bar className="h-3 w-full" />
                <Bar className="h-3 w-full" />
                <Bar className="h-3 w-2/3" />
              </div>
            ) : (
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-300">
                {settings?.footerDesc ||
                  "Integrated security and facility services that keep people, places and operations safe, clean and running."}
              </p>
            )}

            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {socials.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#FFC20E] hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick links */}
          <nav aria-label="Quick links">
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-5 flex flex-col gap-3">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <FooterLink {...l} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Services (from API) */}
          <nav aria-label="Services">
            <h3 className="text-sm font-semibold text-white">Services</h3>
            <ul
              className="mt-5 flex flex-col gap-3"
              aria-busy={loadingServices}
            >
              {loadingServices
                ? Array.from({ length: 4 }).map((_, i) => (
                    <li key={i}>
                      <Bar className="h-4 w-36" />
                    </li>
                  ))
                : services.slice(0, 6).map((s) => (
                    <li key={s._id}>
                      <FooterLink
                        label={s.title}
                        href={`/services/${encodeURIComponent(s.title)}/${s._id}`}
                      />
                    </li>
                  ))}
            </ul>
          </nav>

          {/* Contact (from settings) */}
          <div>
            <h3 className="text-sm font-semibold text-white">Contact</h3>

            {loadingSettings ? (
              <ul className="mt-5 flex flex-col gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <span className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-white/10" />
                    <Bar className="h-4 w-40" />
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="mt-5 flex flex-col gap-4 text-sm text-slate-300">
                {address && (
                  <li className="flex items-start gap-3">
                    <ContactIcon>
                      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </ContactIcon>
                    <span className="pt-1.5">{address}</span>
                  </li>
                )}
                {mobiles.length > 0 && (
                  <li className="flex items-start gap-3">
                    <ContactIcon>
                      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
                    </ContactIcon>
                    <div className="flex min-h-9 flex-col items-start justify-center gap-1">
                      {mobiles.map((number, i) => (
                        <a
                          key={`${number}-${i}`}
                          href={`tel:${number.replace(/[^\d+]/g, "")}`}
                          aria-label={`Call ${number}`}
                          className="transition-colors hover:text-white"
                        >
                          {number}
                        </a>
                      ))}
                    </div>
                  </li>
                )}
                {mail && (
                  <li>
                    <a
                      href={`mailto:${mail}`}
                      className="flex items-center gap-3 break-all transition-colors hover:text-white"
                    >
                      <ContactIcon>
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="m3 7 9 6 9-6" />
                      </ContactIcon>
                      {mail}
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {settings?.footerCopyrights ||
              `© ${year ?? ""} ${BRAND}. All rights reserved.`}
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>

      {/* Oversized outlined wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden pb-2 text-center"
      >
        <span className="block whitespace-nowrap text-[4vw] font-black uppercase leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,0.12)]">
          {BRAND}
        </span>
      </div>
    </footer>
  );
};

export default Footer;
