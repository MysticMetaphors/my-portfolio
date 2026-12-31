import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { CursorTag } from "@/components/cursor-tag";
import { SmoothScroll } from "@/components/smooth-scroll";
import { site } from "@/lib/content";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin-opsz.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: site.title,
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    siteName: site.name,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  colorScheme: "only light",
  themeColor: "#f7f7f8",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" className={inter.variable}>
      <body>
        <SmoothScroll />
        {children}
        <CursorTag />
      </body>
    </html>
  );
}
