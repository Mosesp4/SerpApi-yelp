import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BizScout — Business Intelligence Dashboard",
  description:
    "Unified business profiles aggregating Google Local, Yelp, and Google Maps data via SerpApi.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
