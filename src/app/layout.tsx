import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import ToastContainer from "@/components/ToastContainer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Marketplace 360° | El Futuro del Comercio Mayorista B2B",
  description:
    "La plataforma B2B que combina IA Generativa, WhatsApp Commerce y SEO Autopilot para que vendas más, con menos esfuerzo. Comisiones bajas, negociación automatizada 24/7.",
  keywords: ["marketplace", "B2B", "mayorista", "comercio", "IA", "WhatsApp Commerce", "SEO"],
  openGraph: {
    title: "Marketplace 360° | Comercio Mayorista con IA",
    description: "La evolución del comercio mayorista B2B impulsada por IA y Social Commerce",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppProvider>
          {children}
          <ToastContainer />
        </AppProvider>
      </body>
    </html>
  );
}
