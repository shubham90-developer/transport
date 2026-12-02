import type { Metadata } from "next";

import OurClients from "../pages/OurClients";
import CompanyOverview from "./components/CompanyOverview";
import AboutUs from "../pages/AboutUs";
import CoreValue from "./components/CoreValue";
import LeadershipTeam from "./components/LeadershipTeam";
import AboutBanner from "./components/AboutBanner";

export const metadata: Metadata = {
  title: "About Narode Transport | Our Company, Values & Leadership",

  description:
    "Discover Narode Transport, our company overview, mission, core values, leadership team and commitment to delivering reliable transportation and logistics solutions.",

  keywords: [
    "About Narode Transport",
    "Narode Transport company",
    "transport company in India",
    "transportation company",
    "logistics company",
    "transport services",
    "transport company profile",
    "company mission and vision",
    "company core values",
    "transport leadership team",
    "reliable logistics services",
    "professional transportation solutions",
    "goods transportation services",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/about",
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
    title: "About Narode Transport | Our Company, Values & Leadership",
    description:
      "Get to know Narode Transport, our company journey, clients, core values and leadership team. Discover our commitment to reliable transportation and logistics services.",
    url: "https://www.narodetransport.com/about",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "About Narode Transport - Company Overview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "About Narode Transport | Our Company & Team",
    description:
      "Learn about Narode Transport, our company values, leadership and commitment to reliable transport and logistics services.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const AboutPage = () => {
  return (
    <main>
      <AboutBanner />
      <OurClients />
      <CompanyOverview />
      <AboutUs />
      <CoreValue />
      <LeadershipTeam />
    </main>
  );
};

export default AboutPage;
