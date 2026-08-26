import type { Metadata, Viewport } from "next";
import { Cinzel, Plus_Jakarta_Sans, Marcellus } from "next/font/google";
import "./globals.css";
import { PageTransition } from "@/components/motion/page-transition";
import { WhatsAppChat } from "@/components/layout/whatsapp-chat";
import { BackToTop } from "@/components/layout/back-to-top";
import { NewsletterPopup } from "@/components/layout/newsletter-popup";

const cinzel = Cinzel({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const SITE_TITLE = "SAGAR777 — Tradition, Reimagined";
const SITE_DESCRIPTION =
  "SAGAR777 — premium Indian women's ethnic wear. Sarees, suits, lehengas and anarkalis from Sagar Sarees, Meerut.";

export const metadata: Metadata = {
  title: {
    default: SITE_TITLE,
    template: "%s | SAGAR777",
  },
  description: SITE_DESCRIPTION,
  metadataBase: new URL("https://sagar777.in"),
  openGraph: {
    type: "website",
    siteName: "SAGAR777",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "https://sagar777.in",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

// Static hex, not the CSS var — meta/theme-color can't read custom
// properties. Kept in sync with --sagar-magenta in globals.css.
export const viewport: Viewport = {
  themeColor: "#e91e8c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${cinzel.variable} ${marcellus.variable} ${plusJakarta.variable} antialiased`}>
        <PageTransition>{children}</PageTransition>
        <WhatsAppChat />
        <NewsletterPopup />
        <BackToTop />
      </body>
    </html>
  );
}
