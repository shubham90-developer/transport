import type { Metadata } from "next";

import ClientBanner from "./components/ClientBanner";
import OurClients from "./components/OurClients";

export const metadata: Metadata = {
  title: "Our Clients | Trusted Partners & Business Relationships",

  description:
    "Meet the clients and business partners who trust Narode Transport for reliable transportation, logistics and professional service solutions. Discover our valued business relationships.",

  keywords: [
    "Narode Transport clients",
    "our clients Narode Transport",
    "Narode Transport partners",
    "transportation company clients",
    "logistics business partners",
    "trusted transport company",
    "corporate transportation services",
    "business logistics solutions",
    "transportation partnerships",
    "reliable logistics company",
    "transport service providers",
    "corporate transport solutions",
    "logistics client relationships",
    "transportation services India",
    "Narode Transport trusted clients",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/clients",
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
    title: "Our Clients | Trusted Partners - Narode Transport",
    description:
      "Explore the businesses and clients who trust Narode Transport for professional transportation and logistics solutions. Building strong partnerships through reliable service.",
    url: "https://www.narodetransport.com/clients",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Our Valued Clients and Business Partners",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Our Clients & Partners | Narode Transport",
    description:
      "Discover the clients and business partners who trust Narode Transport for reliable transportation and logistics services.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const ClientPage = () => {
  return (
    <main>
      <ClientBanner />
      <OurClients />
    </main>
  );
};

export default ClientPage;
