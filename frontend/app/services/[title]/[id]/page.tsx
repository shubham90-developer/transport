import type { Metadata } from "next";

import ServicesDetails from "./components/ServicesDetails";
import WhatsInclude from "./components/WhatsInclude";
import Places from "./components/Places";
import HowItWorks from "./components/HowItWorks";
import Faq from "./components/Faq";
import Testimonials from "./components/Testimonials";
import Banner from "@/app/pages/Banner";
import { Suspense } from "react";
import ServiceBanner from "./components/ServiceBanner";

export const metadata: Metadata = {
  title: "Service Details | Professional Transport & Logistics Solutions",

  description:
    "Explore detailed transportation and logistics services from Narode Transport. Discover service features, locations, what's included, our work process and customer experiences.",

  keywords: [
    "Narode Transport service details",
    "transportation service details",
    "logistics services",
    "professional transport solutions",
    "goods transportation services",
    "freight transportation services",
    "cargo transport solutions",
    "road transport services",
    "commercial transportation",
    "industrial logistics services",
    "business transportation solutions",
    "transport service locations",
    "transport service process",
    "reliable logistics company",
    "transport company India",
    "Narode Transport services",
    "transportation service FAQ",
    "logistics service provider",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/services/details",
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
    title: "Service Details | Narode Transport",
    description:
      "Discover Narode Transport's professional transportation and logistics solutions. Explore our services, locations, features, work process and customer testimonials.",
    url: "https://www.narodetransport.com/services/details",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Professional Transport and Logistics Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Service Details | Narode Transport",
    description:
      "Explore transportation services, service features, locations and logistics solutions from Narode Transport.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const ServicesDetailsPage = () => {
  return (
    <main>
      <ServiceBanner />

      <Suspense fallback={null}>
        <ServicesDetails />
      </Suspense>

      <Suspense fallback={null}>
        <WhatsInclude />
      </Suspense>

      <Suspense fallback={null}>
        <Banner />
      </Suspense>

      <Suspense fallback={null}>
        <Places />
      </Suspense>

      <Suspense fallback={null}>
        <HowItWorks />
      </Suspense>

      <Suspense fallback={null}>
        <Faq />
      </Suspense>

      <Suspense fallback={null}>
        <Testimonials />
      </Suspense>
    </main>
  );
};

export default ServicesDetailsPage;
