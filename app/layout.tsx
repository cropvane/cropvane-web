import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque } from "next/font/google";
import { Header } from "@/components/Header";
import { Providers } from "@/components/Providers";
import messages from "@/messages/en.json";
import "./globals.css";

// Downloaded at build time and served by the app: no runtime font request.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const body = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  title: messages.site.name,
  description: messages.site.description,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#17130f" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen antialiased">
        <p role="status" className="border-b border-line bg-surface px-4 py-2 text-center text-sm text-drought">
          {messages.site.testnetBanner}
        </p>
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
