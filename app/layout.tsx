import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NetworkErrorBoundary } from "./components/network-boarder";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.hiscomingevangelicalchurch.org"),
  title: {
    default: "His Coming Evangelical Church",
    template: "%s | His Coming Evangelical Church",
  },
  description:
    "Official website of His Coming Evangelical Church — Daily Honey devotionals, Honey From The Rock Bible study, Gospel Hymnal, Online Bible, and Church Programs.",
  icons: {
    icon: "/assets/HCEC_LOGO.png",
  },
  openGraph: {
    title: "His Coming Evangelical Church",
    description:
      "A place of holiness, sacrifice, and divine prosperity. Join us as we prepare souls for His glorious return.",
    type: "website",
    images: [{ url: "/assets/HCEC_LOGO.png", alt: "His Coming Evangelical Church" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link className="h-20 w-25" rel="icon" href="/assets/HCEC_LOGO.png" />
      </head>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#f8fafc] text-gray-900 flex flex-col min-h-screen`}
      >
        <NetworkErrorBoundary>
          <Navbar />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <Footer />
        </NetworkErrorBoundary>
      </body>
    </html>
  );
}
