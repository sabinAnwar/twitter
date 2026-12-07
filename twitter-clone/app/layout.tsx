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
  title: "Fullstack Tweets",
  description: "Share your thoughts. Explore trending tweets. Connect with the world.",
};

// Runs before the page is painted, so a saved dark theme doesn't flash white.
// No saved choice → follow the operating system.
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning // the theme script adds the "dark" class before React loads
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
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
