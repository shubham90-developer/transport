"use client";

import { useEffect, useState } from "react";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";

const TermsBanner = () => {
  // use API data only after mount, so server and first client render match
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
  if (!seo?.termsTitle || !seo.termsBgImage) return null;

  return (
    <BreadcrumbBanner
      eyebrow="Terms & Conditions"
      title={seo.termsTitle}
      accent={seo.termsSubTitle}
      breadcrumb={[
        { label: "Home", href: "/" },
        { label: "Terms & Conditions" },
      ]}
      image={seo.termsBgImage}
    />
  );
};

export default TermsBanner;
