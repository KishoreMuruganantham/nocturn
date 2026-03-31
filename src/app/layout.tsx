import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Manrope, JetBrains_Mono } from "next/font/google";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nocturn — Your AI Study Companion",
  description:
    "An offline AI-powered homework assistant. Get step-by-step help with math, science, and more.",
  applicationName: "Nocturn",
  keywords: ["homework", "study", "AI", "assistant", "offline", "education"],
  openGraph: {
    type: "website",
    title: "Nocturn — Your AI Study Companion",
    description:
      "An offline AI-powered homework assistant. Get step-by-step help with math, science, and more.",
    siteName: "Nocturn",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nocturn — Your AI Study Companion",
    description:
      "An offline AI-powered homework assistant. Get step-by-step help with math, science, and more.",
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${manrope.variable} ${jetbrainsMono.variable}`}>
      <head>
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';"
        />
      </head>
      <body className="bg-bg-primary font-sans text-text-primary antialiased">
        <ErrorBoundary>
          <div className="nocturn-bg" aria-hidden="true">
            <div className="nocturn-orb nocturn-orb--1" />
            <div className="nocturn-orb nocturn-orb--2" />
          </div>
          <main className="relative z-0">{children}</main>
        </ErrorBoundary>
      </body>
    </html>
  );
}
