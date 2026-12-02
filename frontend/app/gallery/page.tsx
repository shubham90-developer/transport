import type { Metadata } from "next";

import Gallery from "./components/Gallery";
import GalleryBanner from "./components/GalleryBanner";

export const metadata: Metadata = {
  title: "Our Gallery | Narode Transport Photos & Videos",

  description:
    "Explore the Narode Transport gallery featuring our transportation operations, logistics activities, fleet, projects, team and company highlights through photos and videos.",

  keywords: [
    "Narode Transport gallery",
    "Narode Transport photos",
    "Narode Transport images",
    "transport company gallery",
    "transportation services gallery",
    "logistics company photos",
    "transport fleet images",
    "truck transportation photos",
    "goods transportation gallery",
    "logistics operations images",
    "transport company projects",
    "transportation industry photos",
    "cargo transport gallery",
    "Narode Transport videos",
    "transportation company India",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/gallery",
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
    title: "Our Gallery | Narode Transport",
    description:
      "Take a look at Narode Transport's gallery showcasing our fleet, transportation operations, logistics projects, team and company activities.",
    url: "https://www.narodetransport.com/gallery",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport Gallery - Transportation and Logistics",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Narode Transport Gallery | Photos & Videos",
    description:
      "Explore photos and videos of Narode Transport's fleet, logistics operations, projects and company activities.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const GalleryPage = () => {
  return (
    <main>
      <GalleryBanner />
      <Gallery />
    </main>
  );
};

export default GalleryPage;
