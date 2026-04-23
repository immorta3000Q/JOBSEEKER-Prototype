import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "JobPortal — Find Your Next Role",
  description: "Browse curated job postings and apply instantly.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased bg-gray-50 text-gray-900 min-h-screen flex flex-col font-sans">
        <Providers>
          <Navigation />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <footer className="bg-white border-t border-gray-200 py-8 text-center text-gray-500 text-sm">
            <p>© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
