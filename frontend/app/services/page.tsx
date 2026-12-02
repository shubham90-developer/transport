import type { Metadata } from "next";

import Services from "./components/Services";
import ServicesBanner from "./components/ServicesBanner";

export const metadata: Metadata = {
  title:
    "Our Services | Transportation & Logistics Solutions - Narode Transport",

  description:
    "Explore Narode Transport services offering reliable transportation, goods movement, freight handling and professional logistics solutions. Discover efficient and dependable transport services for your business.",

  keywords: [
    "Narode Transport services",
    "transportation services",
    "logistics services",
    "goods transportation services",
    "freight transportation",
    "cargo transport services",
    "road transport services",
    "commercial transportation",
    "industrial transport services",
    "business logistics solutions",
    "transport company in India",
    "professional transport services",
    "reliable goods delivery",
    "supply chain transportation",
    "transport service provider",
    "logistics solutions for businesses",
    "Narode Transport logistics",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/services",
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
    title: "Our Services | Transportation & Logistics - Narode Transport",
    description:
      "Discover reliable transportation, freight, cargo and logistics solutions from Narode Transport. Explore our services and find the right transport solution for your business.",
    url: "https://www.narodetransport.com/services",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Professional Transportation and Logistics Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Our Services | Narode Transport",
    description:
      "Explore professional transportation, cargo, freight and logistics services with Narode Transport.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const ServicesPage = () => {
  return (
    <main>
      <ServicesBanner />
      <Services />
    </main>
  );
};

export default ServicesPage;
