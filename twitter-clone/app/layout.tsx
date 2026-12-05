import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import SideMenu from "@/app/components/SideMenu";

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
          {/* Menu on the left, the page on the right. On phones the menu is a top bar. */}
          <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
            <SideMenu />
            <div className="min-w-0 flex-1 px-4 pb-16 md:pl-2 md:pr-6">{children}</div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
