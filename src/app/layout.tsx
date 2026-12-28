import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import CompareTray from "@/components/CompareTray";
import CookieConsent from "@/components/CookieConsent";
import { SITE_URL, SITE_NAME } from "@/lib/seo/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DealScout AI — Compare prices, find real deals",
    template: "%s | DealScout AI",
  },
  description:
    "AI-assisted product discovery and price comparison across Amazon, Flipkart, eBay, and more.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "DealScout AI — Compare prices, find real deals",
    description:
      "AI-assisted product discovery and price comparison across Amazon, Flipkart, eBay, and more.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "DealScout AI — Compare prices, find real deals",
    description:
      "AI-assisted product discovery and price comparison across Amazon, Flipkart, eBay, and more.",
  },
  other: {
    "mitgo-verification": "13cacad8-3414-494c-a151-04dc3c42c498",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CompareTray />
        <CookieConsent />
      </body>
    </html>
  );
}
