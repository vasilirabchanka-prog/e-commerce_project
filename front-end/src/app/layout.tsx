import type { Metadata } from "next";
import "./globals.css";
import { I18nProvider } from "@/components/I18nProvider";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "Shop Catalog", template: "%s | Shop Catalog" },
  description: "Product catalog with search, filters and multi-seller offers",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <I18nProvider>
          <Header />
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
        </I18nProvider>
      </body>
    </html>
  );
}
