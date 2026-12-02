"use client";

import { useEffect, useState } from "react";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";

const ServicesBanner = () => {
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
  if (!seo?.servicesTitle || !seo.servicesBgImage) return null;

  return (
    <BreadcrumbBanner
      eyebrow="Our Services"
      title={seo.servicesTitle}
      accent={seo.servicesSubTitle}
      breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Services" }]}
      image={seo.servicesBgImage}
    />
  );
};

export default ServicesBanner;
