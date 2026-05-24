import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { UserProvider } from "@/context/UserContext";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

export const metadata: Metadata = {
  title: "FitMM — Myanmar Virtual Try-On",
  description:
    "Discover your perfect fit with AI-powered virtual try-on. Upload your body info, get a 3D avatar, and explore Myanmar's best local fashion brands.",
  keywords: ["Myanmar", "fashion", "virtual try-on", "AI", "local brands", "3D avatar"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col noise-overlay">
        <UserProvider>
          <Navbar />
          <main className="flex-1 pt-16">{children}</main>
          <Footer />
        </UserProvider>
      </body>
    </html>
  );
}
