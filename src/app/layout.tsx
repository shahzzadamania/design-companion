import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ProviderDefaultInit } from "@/components/shared/provider-default-init";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Design Companion",
  description: "An internal AI workspace for product, brand, UX, and design teams.",
};

const SERVER_DEFAULT_PROVIDER =
  process.env.AI_PROVIDER === "anthropic" || process.env.AI_PROVIDER === "local" || process.env.AI_PROVIDER === "groq"
    ? process.env.AI_PROVIDER
    : "mock";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} data-default-ai-provider={SERVER_DEFAULT_PROVIDER}>
      <body className="min-h-full flex flex-col">
        <ProviderDefaultInit />
        {children}
      </body>
    </html>
  );
}
