import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b3370",
};

export const metadata: Metadata = {
  title: `${SITE_CONFIG.shortName} – ${SITE_CONFIG.fullName}`,
  description: `${SITE_CONFIG.fullName} (${SITE_CONFIG.shortName}) — ${SITE_CONFIG.tagline}. Peer-reviewed, refereed multidisciplinary international journal. Submit your paper via Docs form, get Email/WhatsApp updates, and receive watermarked published papers with unique publication numbers.`,
  keywords: [
    "AIJMR",
    "Arvika International Journal",
    "Multidisciplinary Research",
    "Research for Better Education",
    "peer reviewed journal",
    "paper submission",
    "academic journal",
    "UGC CARE",
  ],
  icons: {
    icon: SITE_CONFIG.logoPath,
    apple: SITE_CONFIG.logoPath,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
