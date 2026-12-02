import type { Metadata } from "next";

import TermsConditions from "./components/TermsConditions";
import TermsBanner from "./components/TermsBanner";

export const metadata: Metadata = {
  title: "Terms & Conditions | Narode Transport - Website Usage Policy",

  description:
    "Read the Terms and Conditions of Narode Transport to understand the rules, responsibilities, website usage policies, service terms and conditions governing the use of our transportation and logistics services.",

  keywords: [
    "Narode Transport terms and conditions",
    "Narode Transport terms of service",
    "transport company terms and conditions",
    "logistics service terms",
    "transportation service agreement",
    "website terms of use",
    "website usage policy",
    "terms of service India",
    "customer service terms",
    "transport service policies",
    "freight transportation terms",
    "cargo service conditions",
    "business service agreement",
    "Narode Transport legal policy",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/terms-conditions",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
    },
  },

  openGraph: {
    title: "Terms & Conditions | Narode Transport",
    description:
      "Review Narode Transport's Terms and Conditions covering website usage, service policies, customer responsibilities and transportation service agreements.",
    url: "https://www.narodetransport.com/terms-conditions",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Terms and Conditions",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions | Narode Transport",
    description:
      "Read the Terms and Conditions of Narode Transport, including website usage rules and transportation service policies.",
    images: ["/og-image.jpg"],
  },

  category: "legal",
};

const TermsConditionsPage = () => {
  return (
    <main>
      <TermsBanner />
      <TermsConditions />
    </main>
  );
};

export default TermsConditionsPage;
