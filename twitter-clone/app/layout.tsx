import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Header from "@/app/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Let's Tweet",
  description: "Share your thoughts. Explore trending tweets. Connect with the world.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>
          {/* Left menu + middle column. On phones the menu becomes a top bar. */}
          <div className="mx-auto flex min-h-screen max-w-4xl flex-col md:flex-row">
            <div className="md:w-60 md:shrink-0">
              <Header />
            </div>
            <div className="flex min-w-0 flex-1 flex-col border-line bg-white md:border-x">
              {children}
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
