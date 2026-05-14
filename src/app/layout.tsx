import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { CartProvider } from "@/context/CartContext";
import { Providers } from "@/components/providers/Providers";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { getSettings } from "@/lib/db";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: ".p9th | Next-Generation Discord Suite",
  description: ".p9th — the next-generation Discord automation suite. Performance-first, security-driven.",
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let userRole = null;
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('auth_session')?.value;
  if (sessionCookie) {
    try {
      const session = JSON.parse(decodeURIComponent(sessionCookie));
      userRole = session.role;
    } catch (e) { }
  }

  let settings;
  try {
    settings = await getSettings();
  } catch (e) {
    console.error("Failed to load settings in RootLayout:", e);
    settings = {}; // Fallback
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex min-h-screen flex-col`}
        suppressHydrationWarning
      >
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false} disableTransitionOnChange>
          <CartProvider>
            <Providers>
              <Header initialRole={userRole} />
              <main className="flex-1">{children}</main>
            </Providers>
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
