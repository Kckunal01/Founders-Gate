import type { Metadata, Viewport } from "next";
import { Manrope, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Founders Gate — The Network That Moves Builders Forward",
  description:
    "A global network for founders, operators, and builders. Access, opportunities, and distribution. Free to join, application required.",
  openGraph: {
    title: "Founders Gate",
    description:
      "The network that moves builders forward. Free to join · Application required.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050607",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${cormorant.variable} bg-space text-warmwhite`}
    >
      <body className="min-h-screen bg-space font-sans text-warmwhite antialiased selection:bg-burnt/30 selection:text-warmwhite">
        {children}
      </body>
    </html>
  );
}
