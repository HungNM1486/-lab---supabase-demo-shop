import type { Metadata } from "next";
import { Instrument_Serif, Inter, IBM_Plex_Mono } from "next/font/google";
import Header from "@/app/components/Header";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Mộc — Đồ cơ bản, làm tử tế",
  description: "Đồ cơ bản chất lượng: áo thun, quần jean, giày sneaker.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${instrumentSerif.variable} ${inter.variable} ${plexMono.variable} bg-nga font-sans text-than antialiased`}
      >
        <Header />
        {children}
      </body>
    </html>
  );
}
