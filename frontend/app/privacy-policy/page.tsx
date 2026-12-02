import type { Metadata } from "next";

import PrivacyPolicy from "./components/PrivacyPolicy";
import PrivacyBanner from "./components/PrivacyBanner";

export const metadata: Metadata = {
  title: "Privacy Policy | Narode Transport - Data Protection & Privacy",

  description:
    "Read the Narode Transport Privacy Policy to understand how we collect, use, protect and manage your personal information when you visit our website or use our transportation and logistics services.",

  keywords: [
    "Narode Transport privacy policy",
    "Narode Transport data protection",
    "privacy policy",
    "personal information protection",
    "data privacy policy",
    "website privacy policy",
    "user data protection",
    "personal data security",
    "information collection policy",
    "data usage policy",
    "customer privacy",
    "online privacy and security",
    "Narode Transport terms and privacy",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/privacy-policy",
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
    title: "Privacy Policy | Narode Transport",
    description:
      "Learn how Narode Transport handles, uses and protects your personal information. Read our privacy policy for details about data collection, security and privacy practices.",
    url: "https://www.narodetransport.com/privacy-policy",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport Privacy Policy and Data Protection",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Narode Transport",
    description:
      "Read the Narode Transport Privacy Policy and learn how we protect and manage your personal information.",
    images: ["/og-image.jpg"],
  },

  category: "legal",
};

const PrivacyPolicyPage = () => {
  return (
    <main>
      <PrivacyBanner />
      <PrivacyPolicy />
    </main>
  );
};

export default PrivacyPolicyPage;
