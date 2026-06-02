import type { Metadata } from "next";
import "./globals.css";
import { AppToaster } from "@/components/ui/toaster";
import { Bebas_Neue, Montserrat } from "next/font/google";

const montserrat = Montserrat({
  subsets: ["latin", "cyrillic"],
  variable: "--font-montserrat"
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas-neue"
});

export const metadata: Metadata = {
  title: "Hockey Ultimate Card Generator",
  description: "Production-ready generator for NHL Ultimate Team style cards"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className={`${montserrat.variable} ${bebasNeue.variable} font-sans bg-background text-foreground`}>
        {children}
        <AppToaster />
      </body>
    </html>
  );
}
