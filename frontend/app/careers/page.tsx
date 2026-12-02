import type { Metadata } from "next";

import Career from "./components/Career";
import CareerBanner from "./components/CareerBanner";

export const metadata: Metadata = {
  title: "Careers at Narode Transport | Jobs & Career Opportunities",

  description:
    "Explore career opportunities at Narode Transport. Join our team, discover current job openings and build your career in the transportation and logistics industry.",

  keywords: [
    "Narode Transport careers",
    "Narode Transport jobs",
    "transportation jobs",
    "logistics jobs in India",
    "transport company careers",
    "career opportunities in logistics",
    "transport recruitment",
    "logistics recruitment",
    "transport industry jobs",
    "supply chain careers",
    "freight and cargo jobs",
    "apply for transport jobs",
    "job openings at Narode Transport",
    "transportation career opportunities",
    "join Narode Transport",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/career",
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
    title: "Careers at Narode Transport | Join Our Team",
    description:
      "Looking for a career in transportation and logistics? Explore job opportunities at Narode Transport and become part of our growing team.",
    url: "https://www.narodetransport.com/career",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Careers at Narode Transport - Job Opportunities",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Careers at Narode Transport | Job Opportunities",
    description:
      "Discover exciting career opportunities and job openings at Narode Transport. Join our transportation and logistics team.",
    images: ["/og-image.jpg"],
  },

  category: "careers",
};

const CareerPage = () => {
  return (
    <main>
      <CareerBanner />
      <Career />
    </main>
  );
};

export default CareerPage;
