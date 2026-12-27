import type { Metadata } from "next";
import "@fontsource-variable/montserrat/index.css";
import "./globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LanguageProvider from "@/components/LanguageProvider";
import JsonLd from "@/components/JsonLd";
import ScrollToTop from "@/components/ScrollToTop";
import { origin } from "@/lib/articles";
import { organization } from "@/lib/schema";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "EduStar Academic Centre",
    template: "%s - EduStar Academic Centre",
  },
  description:
    "Shaping Futures, One Student at a Time. A MOE Registered Education Centre. Our mission is to be a leading provider of educational services in Singapore and beyond.",
  icons: {
    icon: "/images/favicon-32.jpg",
    apple: "/images/apple-icon.jpg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white">
        <JsonLd data={{ "@context": "https://schema.org", ...organization }} />
        <LanguageProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <ScrollToTop />
        </LanguageProvider>
      </body>
    </html>
  );
}
