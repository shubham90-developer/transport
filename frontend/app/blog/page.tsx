import type { Metadata } from "next";

import Blog from "./components/Blog";
import BlogBanner from "./components/BlogBanner";

export const metadata: Metadata = {
  title: "Transport & Logistics Blog | Industry News, Tips & Insights",

  description:
    "Explore the Narode Transport blog for the latest transportation news, logistics industry insights, goods transportation tips, supply chain updates and expert advice.",

  keywords: [
    "Narode Transport blog",
    "transportation blog",
    "logistics blog",
    "transport industry news",
    "logistics industry updates",
    "transportation tips",
    "goods transportation",
    "freight transport news",
    "supply chain management",
    "road transportation services",
    "cargo and logistics insights",
    "transportation industry trends",
    "logistics solutions",
    "transport company India",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/blog",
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
    title: "Transport & Logistics Blog | Narode Transport",
    description:
      "Read the latest transport news, logistics insights, industry trends and useful transportation tips from Narode Transport.",
    url: "https://www.narodetransport.com/blog",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport Blog - Logistics and Transportation Insights",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Transport & Logistics Blog | Narode Transport",
    description:
      "Discover transport industry news, logistics insights, supply chain updates and expert transportation tips.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const BlogPage = () => {
  return (
    <main>
      <BlogBanner />
      <Blog />
    </main>
  );
};

export default BlogPage;
