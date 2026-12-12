import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import PageTransition from "@/components/PageTransition";
import MobileBottomNav from "@/components/MobileBottomNav";
import ServiceWorkerCleanup from "@/components/ServiceWorkerCleanup";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const viewport: Viewport = {
  themeColor: "#030712",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "VIGILANCE — WebGIS Urban Road Intelligence Platform (SIH 2026)",
  description: "Edge AI municipal road distress telemetry, DBSCAN spatial deduplication, and WebGIS work-order triage built for Smart India Hackathon (SIH26124).",
  openGraph: {
    title: "VIGILANCE — WebGIS Urban Road Intelligence Platform",
    description: "Edge AI road distress detection, Haversine spatial clustering, and municipal triage built for SIH 2026.",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Vigilance",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-950 text-slate-100 pb-14 md:pb-0`}
      >
        <ServiceWorkerCleanup />
        <PageTransition>
          {children}
        </PageTransition>
        <MobileBottomNav />
      </body>
    </html>
  );
}
