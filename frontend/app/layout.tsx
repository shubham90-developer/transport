import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import { Suspense } from "react";
import { ToastContainer } from "react-toastify";
import "./style/globals.css";
import TopBar from "./components/TopBar";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsApp from "./components/WhatsApp";
import PrivacyModel from "./components/PrivacyModel";
import { ReduxProviders } from "@/providers/ReduxProviders";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.narodetransport.com"),

  title: {
    default: "Narode Transport | Reliable Transport & Logistics Services",
    template: "%s | Narode Transport",
  },

  description:
    "Narode Transport provides reliable, safe, and efficient transportation, logistics, goods transportation, and professional transport services at competitive prices.",

  applicationName: "Narode Transport",

  keywords: [
    "Narode Transport",
    "transport services",
    "transportation services",
    "logistics services",
    "goods transportation",
    "cargo services",
    "road transport",
    "commercial transport",
    "freight services",
    "truck transportation",
    "local transport services",
    "transport company in India",
    "reliable logistics company",
    "goods delivery services",
    "supply chain solutions",
  ],

  authors: [{ name: "Narode Transport" }],
  creator: "Narode Transport",
  publisher: "Narode Transport",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.narodetransport.com",
    siteName: "Narode Transport",
    title: "Narode Transport | Reliable Transport & Logistics Services",
    description:
      "Discover reliable transportation and logistics solutions with Narode Transport. Safe, efficient, and professional transport services.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Narode Transport - Transportation and Logistics Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Narode Transport | Reliable Transport Services",
    description:
      "Reliable transportation, cargo, and logistics services with Narode Transport.",
    images: ["/og-image.jpg"],
    creator: "@NarodeTransport",
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  category: "transportation",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${nunitoSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="flex min-h-full flex-col font-sans"
        suppressHydrationWarning
      >
        <ReduxProviders>
          <Suspense fallback={<div className="h-18 w-full bg-white" />}>
            <TopBar />
          </Suspense>

          <Suspense fallback={<div className="h-18 w-full bg-white" />}>
            <Navbar />
          </Suspense>

          {children}

          <WhatsApp />
          <PrivacyModel />

          <Suspense fallback={null}>
            <Footer />
          </Suspense>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            draggable
            theme="light"
          />
        </ReduxProviders>
      </body>
    </html>
  );
}
