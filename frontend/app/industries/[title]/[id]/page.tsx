import type { Metadata } from "next";

import IndustryDetails from "./components/IndustryDetails";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";

export const metadata: Metadata = {
  title: "Industry Solutions | Professional Transport & Logistics Services",

  description:
    "Explore Narode Transport industry-specific solutions and professional services. Discover reliable transportation, logistics, goods movement and customized solutions for business operations.",

  keywords: [
    "Narode Transport industry solutions",
    "industry-specific transport services",
    "transportation solutions",
    "logistics industry services",
    "professional transport services",
    "business transportation solutions",
    "industrial logistics services",
    "goods transportation",
    "commercial transport services",
    "freight and cargo services",
    "supply chain logistics",
    "transport service provider India",
    "reliable logistics solutions",
    "industry transportation services",
    "Narode Transport services",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/industries/details",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    title: "Industry Solutions | Narode Transport",
    description:
      "Discover professional transportation and logistics solutions from Narode Transport. Explore our industry expertise and reliable business transport services.",
    url: "https://www.narodetransport.com/industries/details",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/img/breadcrumb/1.webp",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Industry Solutions and Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Industry Solutions | Narode Transport",
    description:
      "Explore Narode Transport's industry-specific transportation and logistics solutions for businesses.",
    images: ["/img/breadcrumb/1.webp"],
  },

  category: "transportation",
};

const IndustryDetailsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="Our Services"
        title="One partner for a safer"
        accent="cleaner workplace."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Services" }]}
        image="/img/breadcrumb/1.webp"
      />
      <IndustryDetails />
    </main>
  );
};

export default IndustryDetailsPage;
