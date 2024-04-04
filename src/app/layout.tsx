/** @format */

import "./globals.css";
import { Metadata } from "next";
import Providers from "@/components/Providers";
import { Manrope } from "next/font/google";
// import { AxiomWebVitals } from 'next-axiom';

// layout
import Header from "@/components/layout/header";
import AppLayout from "@/components/AppLayout";

const manrope = Manrope({
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Book Me",
  description: "",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <link rel="preload" href="/book-me-logo.svg" as="image" />
      <link rel="preload" href="/book-me-logo-v2.svg" as="image" />
      <link rel="preload" href="/clock.svg" as="image" />
      <link rel="preload" href="/video.svg" as="image" />
      <link rel="preload" href="/calendar.svg" as="image" />
      <link rel="preload" href="/global.svg" as="image" />
      <link rel="preload" href="/calendar-2.svg" as="image" />
      <link rel="preload" href="/onboarding-emoji-2.svg" as="image" />
      <link rel="preload" href="/onboarding-emoji-1.svg" as="image" />
      <link rel="preload" href="/Outlook.svg" as="image" />
      <link rel="preload" href="/microsoft-outlook.svg" as="image" />
      <link rel="preload" href="/microsoft-office.svg" as="image" />
      <link rel="preload" href="/google-calendar.svg" as="image" />
      <link rel="preload" href="/calendar-edit.svg" as="image" />
      <link rel="preload" href="/microsoft-teams.svg" as="image" />
      <link rel="preload" href="/google-meet.svg" as="image" />
      <link rel="preload" href="/zoom-video.svg" as="image" />
      <link rel="preload" href="/bold-arrow-right.svg" as="image" />
      <link rel="preload" href="/microsoft-icon.svg" as="image" />
      <link rel="preload" href="/google-icon.svg" as="image" />
      <body className={`${manrope.className} text-sm max-w[1800px] mx-auto`}>
        {/* <AxiomWebVitals /> */}
        <Providers>
          {/* <Header /> */}
          <AppLayout>{children}</AppLayout>
        </Providers>
      </body>
    </html>
  );
}
