import type { Metadata } from "next";
import { Inter, Outfit, Merriweather } from "next/font/google";
import "./globals.css";
import "./components.css";
import "./landing.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-merriweather",
});

export const metadata: Metadata = {
  title: "BTPHub",
  description:
    "Find a teen babysitter in your Atlanta neighborhood, or list your own hours and rates.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${outfit.variable} ${merriweather.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
