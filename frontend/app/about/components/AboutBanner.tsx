"use client";

import { useEffect, useState } from "react";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";

const AboutBanner = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const { data, isLoading } = useGetSeoPagesQuery();
  const seo = data?.find((page) => !page.isDeleted);

  // loading placeholder
  if (!mounted || isLoading) {
    return <div className="h-72 w-full animate-pulse bg-slate-200" />;
  }

  // no title or image from the API: show no banner
  if (!seo?.aboutTitle || !seo.aboutBgImage) return null;

  return (
    <BreadcrumbBanner
      eyebrow="Perfect Narode Transport Pvt.Ltd"
      title={seo.aboutTitle}
      accent={seo.aboutSubTitle}
      breadcrumb={[{ label: "Home", href: "/" }, { label: "About Us" }]}
      image={seo.aboutBgImage}
    />
  );
};

export default AboutBanner;
