import type { Metadata } from "next";

import Industries from "./components/Industries";
import IndustryBanner from "./components/IndustryBanner";

export const metadata: Metadata = {
  title: "Industries We Serve | Transport & Logistics Solutions",

  description:
    "Discover the industries served by Narode Transport with reliable transportation, goods movement, freight and logistics solutions. Explore our industry expertise and customized transport services.",

  keywords: [
    "Narode Transport industries",
    "industries we serve",
    "transportation services",
    "logistics solutions",
    "industry transport services",
    "industrial transportation",
    "commercial transportation services",
    "goods transportation services",
    "freight transportation",
    "cargo logistics services",
    "supply chain transportation",
    "business logistics solutions",
    "industrial logistics services",
    "transport company India",
    "industry-specific logistics",
    "reliable transport solutions",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/industries",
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
    title: "Industries We Serve | Narode Transport",
    description:
      "Explore how Narode Transport supports different industries through reliable transportation, freight movement and professional logistics solutions.",
    url: "https://www.narodetransport.com/industries",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Industry Transportation and Logistics Solutions",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Industries We Serve | Narode Transport",
    description:
      "Discover industry-specific transportation and logistics solutions from Narode Transport.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const ServicesPage = () => {
  return (
    <main>
      <IndustryBanner />
      <Industries />
    </main>
  );
};

export default ServicesPage;
