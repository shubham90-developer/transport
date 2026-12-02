"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import {
  FaFacebookF,
  FaLinkedinIn,
  FaYoutube,
  FaInstagram,
} from "react-icons/fa";

import { useGetSettingsQuery } from "@/store/settingApi";

type Social = {
  label: string;
  href?: string;
  Icon: IconType;
  hover: string;
};

const contactLinkClass =
  "flex items-center gap-2 transition-colors hover:text-amber-300";

const TopBar = () => {
  // server and first client render must match, so show the skeleton until mounted
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const { data, isLoading } = useGetSettingsQuery();
  const settings = mounted ? data : undefined;
  const loading = !mounted || isLoading;

  const allSocials: Social[] = [
    {
      label: "Facebook",
      href: settings?.facebook,
      Icon: FaFacebookF,
      hover: "hover:bg-[#1877f2] hover:border-[#1877f2]",
    },
    {
      label: "LinkedIn",
      href: settings?.linkedin,
      Icon: FaLinkedinIn,
      hover: "hover:bg-[#0a66c2] hover:border-[#0a66c2]",
    },
    {
      label: "YouTube",
      href: settings?.youtube,
      Icon: FaYoutube,
      hover: "hover:bg-[#ff0000] hover:border-[#ff0000]",
    },
    {
      label: "Instagram",
      href: settings?.instagram,
      Icon: FaInstagram,
      hover: "hover:bg-[#e1306c] hover:border-[#e1306c]",
    },
  ];

  // type guard: after this, href is a plain string
  const socials = allSocials.filter((s): s is Social & { href: string } =>
    Boolean(s.href),
  );

  // main and alternate number; empty values are skipped
  const mobiles = [settings?.mobileNo, settings?.alternateMobileNo]
    .map((n) => n?.trim())
    .filter((n): n is string => Boolean(n));
  const mail = settings?.mail;
  const address = settings?.address;

  // contact items are collected first so a divider can go between them
  const contactItems: { key: string; node: React.ReactNode }[] = [];

  if (mobiles.length > 0) {
    contactItems.push({
      key: "mobile",
      node: (
        <div className="flex items-center gap-2">
          <FaPhoneAlt className="shrink-0 text-amber-400" size={14} />
          {mobiles.map((number, i) => (
            <React.Fragment key={`${number}-${i}`}>
              {i > 0 && <span className="text-white/40">/</span>}
              <a
                href={`tel:${number.replace(/[^\d+]/g, "")}`}
                aria-label={`Call ${number}`}
                className="whitespace-nowrap transition-colors hover:text-amber-300"
              >
                {number}
              </a>
            </React.Fragment>
          ))}
        </div>
      ),
    });
  }

  if (mail) {
    contactItems.push({
      key: "mail",
      node: (
        <a
          href={`mailto:${mail}`}
          aria-label={`Email ${mail}`}
          className={contactLinkClass}
        >
          <FaEnvelope className="text-amber-400" size={14} />
          <span>{mail}</span>
        </a>
      ),
    });
  }

  if (address) {
    contactItems.push({
      key: "address",
      node: (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${address} in Google Maps`}
          className={contactLinkClass}
        >
          <FaMapMarkerAlt className="shrink-0 text-amber-400" size={14} />
          <span>{address}</span>
        </a>
      ),
    });
  }

  // loaded but nothing to show → hide the bar
  if (!loading && contactItems.length === 0 && socials.length === 0) {
    return null;
  }

  return (
    <div className="hidden w-full bg-linear-to-r from-black via-[#050d29] to-[#050d29] text-white md:block">
      <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-6 py-3 text-xs font-medium sm:text-sm">
        {loading ? (
          /* skeleton */
          <>
            <div className="flex animate-pulse items-center">
              <span className="h-4 w-32 rounded bg-white/15" />
              <span className="mx-6 h-5 w-px bg-white/20" />
              <span className="h-4 w-44 rounded bg-white/15" />
              <span className="mx-6 h-5 w-px bg-white/20" />
              <span className="h-4 w-36 rounded bg-white/15" />
            </div>
            <div className="flex animate-pulse items-center gap-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className="h-8 w-8 rounded-full bg-white/15" />
              ))}
            </div>
          </>
        ) : (
          <>
            {/* Contact info, with a partition line between items */}
            <div className="flex flex-wrap items-center gap-y-2">
              {contactItems.map(({ key, node }, i) => (
                <div
                  key={key}
                  className={
                    i > 0 ? "ml-6 border-l border-white/25 pl-6" : undefined
                  }
                >
                  {node}
                </div>
              ))}
            </div>

            {/* Social links, with a partition line before them */}
            {socials.length > 0 && (
              <div
                className={`flex items-center gap-2.5 ${
                  contactItems.length > 0 ? "border-l border-white/25 pl-6" : ""
                }`}
              >
                {socials.map(({ label, href, Icon, hover }) => (
                  <Link
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-white/5 text-white/90 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:text-white hover:shadow-lg ${hover}`}
                  >
                    <Icon size={13} />
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TopBar;
