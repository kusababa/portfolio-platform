import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Portfolio | Full-Stack Engineer",
    template: "%s | Portfolio",
  },
  description:
    "Full-Stack Engineer specializing in AWS, Next.js, and modern web technologies. Personal training and apparel brand.",
  keywords: ["Full-Stack", "AWS", "Next.js", "TypeScript", "Personal Training"],
  authors: [{ name: "Your Name" }],
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "Portfolio",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="bg-background text-text-primary min-h-screen flex flex-col antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
