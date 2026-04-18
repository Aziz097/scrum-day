import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Geist } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const bricolage = Bricolage_Grotesque({ 
  subsets: ["latin"],
  variable: "--font-bricolage",
});

const jetbrains = JetBrains_Mono({ 
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "SPRINT/FLOW - Tactical Scheduler",
  description: "Advanced Sprint Scheduler with autonomous gap resolution",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SPRINT/FLOW",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={cn("h-full", "antialiased", bricolage.variable, jetbrains.variable, "font-sans", geist.variable)}>
      <body suppressHydrationWarning className="h-full flex flex-col bg-base-0 text-base-900 font-sans relative selection:bg-accent-primary selection:text-white">
        <div className="noise-overlay"></div>
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}