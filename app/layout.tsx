import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import Providers from "@/components/shared/Providers";
import LayoutShell from "@/components/shared/LayoutShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Golf Charity Subscription Platform",
  description:
    "Subscribe to golf, win monthly prizes, and support charities that matter to you.",
  keywords: ["golf", "charity", "subscription", "monthly draw", "prizes"],
  openGraph: {
    title: "Golf Charity Subscription Platform",
    description: "Play golf, win prizes, support charity.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans bg-cream text-charcoal antialiased">
        <Providers>
          <LayoutShell>{children}</LayoutShell>
        </Providers>
      </body>
    </html>
  );
}
