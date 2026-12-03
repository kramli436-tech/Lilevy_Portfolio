import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Outfit
} from "next/font/google";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { AudioProvider } from "@/lib/audio";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap"
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap"
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap"
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap"
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060814"
};

export const metadata: Metadata = {
  title: "Lilevy // Muhamad Ramli Kusuma Wardhana | Portfolio & Lilevy Comics",
  description:
    "Portofolio Astral Muhamad Ramli Kusuma Wardhana (Lilevy): proyek utama Lilevy Comics, rilis GitHub pilihan, sinkronisasi real-time Blogger, YouTube @ramli_rpl, Wattpad L1levy, dan AMV After Effects."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${outfit.variable} ${cormorant.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <LanguageProvider>
          <AudioProvider>{children}</AudioProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
