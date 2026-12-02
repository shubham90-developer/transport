"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useGetSettingsQuery } from "@/store/settingApi";

const FALLBACK_LOGO = "/img/logo.jpeg";

const Logo = () => {
  const { data: settings } = useGetSettingsQuery();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const logoSrc = (mounted && settings?.logo) || FALLBACK_LOGO;

  return (
    <Link
      href="/"
      className="flex items-center gap-2.5"
      aria-label="Narode Transport home"
    >
      <Image
        src={logoSrc}
        alt="Narode Transport"
        width={400}
        height={100}
        priority
        className="h-10 w-40 object-contain object-left sm:h-12 sm:w-40 lg:mt-10 lg:h-auto lg:w-30"
      />
    </Link>
  );
};

export default Logo;
