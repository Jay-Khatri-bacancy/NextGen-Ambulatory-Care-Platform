import type { Metadata } from "next";
import "./globals.css";
import PageTransitionIndicator from "@/components/page-transition-indicator";

export const metadata: Metadata = {
  title: "Greenway NextGen Care Platform",
  description: "Ambulatory care dashboard built with Next.js App Router and Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <PageTransitionIndicator />
        {children}
      </body>
    </html>
  );
}
