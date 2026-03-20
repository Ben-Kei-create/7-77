import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PrototypeAppProvider } from "@/state/prototype-app-context";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "7:77",
  description: "A number-only social web prototype.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        <PrototypeAppProvider>{children}</PrototypeAppProvider>
      </body>
    </html>
  );
}
