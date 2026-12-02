import type { Metadata } from "next";

import Contact from "./components/Contact";
import ContactBanner from "./components/ContactBanner";

export const metadata: Metadata = {
  title: "Contact Narode Transport | Get in Touch With Our Team",

  description:
    "Contact Narode Transport for reliable transportation, logistics and goods transport services. Get in touch with our team for business enquiries, service information and transportation solutions.",

  keywords: [
    "Contact Narode Transport",
    "Narode Transport contact",
    "Narode Transport phone number",
    "Narode Transport email",
    "transport company contact",
    "logistics company contact",
    "transportation service enquiry",
    "goods transportation enquiry",
    "freight services contact",
    "transport service provider India",
    "logistics support",
    "transportation business enquiries",
    "cargo transport enquiry",
    "request transport services",
    "Narode Transport customer support",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "https://www.narodetransport.com/contact",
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
    title: "Contact Us | Narode Transport",
    description:
      "Have questions about transportation and logistics services? Contact Narode Transport for business enquiries, service details and professional assistance.",
    url: "https://www.narodetransport.com/contact",
    siteName: "Narode Transport",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Contact Narode Transport - Transportation and Logistics Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact Narode Transport | Get in Touch",
    description:
      "Get in touch with Narode Transport for transportation, logistics and business enquiries. Our team is ready to assist you.",
    images: ["/og-image.jpg"],
  },

  category: "transportation",
};

const ContactPage = () => {
  return (
    <main>
      <ContactBanner />
      <Contact />
    </main>
  );
};

export default ContactPage;
