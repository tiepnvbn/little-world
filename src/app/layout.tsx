import type { Metadata, Viewport } from "next";
import { Baloo_2 } from "next/font/google";
import { AppEffects } from "@/components/kids-ui/AppEffects";
import "./globals.css";

const baloo = Baloo_2({
  variable: "--font-kids",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Little World – Thế giới của bé",
  description: "Trò chơi an toàn, giáo dục cho bé 2–5 tuổi. Không quảng cáo.",
  applicationName: "Little World",
  appleWebApp: { capable: true, title: "Little World", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/icons/apple-touch-icon.png",
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#FFF8EE",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${baloo.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AppEffects />
        {children}
      </body>
    </html>
  );
}
