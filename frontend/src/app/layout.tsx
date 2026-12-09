import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";

import { getDictionary } from "@/i18n/dictionaries";
import { MotionProvider } from "@/components/site/MotionProvider";
import { I18nProvider } from "@/i18n/provider";
import { getLang } from "@/i18n/server";
import { getSite } from "@/lib/api";
import { SITE_URL } from "@/lib/config";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { tr } from "@/lib/utils";

import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "latin-ext"], display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const [lang, site] = await Promise.all([getLang(), getSite()]);
  const t = getDictionary(lang);
  const settings = site?.settings;
  const profile = site?.profile;
  const title = tr(settings, "seo_title", lang) || t.meta.defaultTitle;
  const description = tr(settings, "seo_description", lang) || t.meta.defaultDescription;
  const base = settings?.site_url || SITE_URL;

  return {
    metadataBase: new URL(base),
    title: { default: title, template: `%s — ${profile?.name || "Portfolio"}` },
    description,
    applicationName: profile?.name,
    authors: profile?.name ? [{ name: profile.name }] : undefined,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      title,
      description,
      siteName: profile?.name || "Portfolio",
      locale: "en_US",
      images: settings?.og_image ? [{ url: settings.og_image, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: settings?.og_image ? [settings.og_image] : undefined,
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#050709",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="noise min-h-dvh bg-bg text-fg">
        <I18nProvider lang={lang}>
          <MotionProvider>{children}</MotionProvider>
        </I18nProvider>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--color-card)",
              border: "1px solid var(--color-line)",
              color: "var(--color-fg)",
              fontFamily: "var(--font-geist-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
