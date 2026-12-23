import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { IS_PREVIEW, ogImage, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Defaults only. No canonical here: pages without their own metadata would
// inherit it and all point at the homepage.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Dan Labrador — Software Engineer", template: "%s · Dan Labrador" },
  description:
    "Dan Labrador is a software engineer at paintOS who connects SaaS tools into automated workflows and builds Python and SQL data pipelines.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    images: [ogImage("Software engineer.")],
  },
  twitter: { card: "summary_large_image", creator: "@danlabrador" },
  ...(IS_PREVIEW ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          {children}
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
