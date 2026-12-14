import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import type { ReactNode } from "react";

import "./globals.css";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const metadataBase = new URL(
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000",
);

export const metadata: Metadata = {
  metadataBase,
  title: {
    default: "Lead Centre · Old Post Lodge",
    template: "%s · Old Post Lodge",
  },
  description: "Desk for Old Post Lodge trip enquiries from Meta ads, the website, and email.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Lead Centre · Old Post Lodge",
    description: "Desk for Old Post Lodge trip enquiries from Meta ads, the website, and email.",
    images: [{ url: "/opl-logo.png", alt: "Old Post Lodge" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#074151",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-ink">{children}</body>
    </html>
  );
}
