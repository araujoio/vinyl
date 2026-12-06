import "@/css/globals.css";
import { ThemeProvider } from "@wrksz/themes/next";
import { Noto_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { InitialLoadingScreen } from "@/components/layout/initial-loading-screen";
import { AuthProvider } from "@/context/auth-context";
import { PlayerProvider } from "@/context/player-context";
import { routing } from "@/i18n/routing";

const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-noto-sans",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html lang={locale} className={notoSans.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${notoSans.className} h-screen overflow-hidden bg-background font-sans text-foreground antialiased transition-colors duration-200`}
      >
        <ThemeProvider themes={["light", "dark", "amoled"]} value={{ amoled: "dark amoled" }}>
          <InitialLoadingScreen />
          <NextIntlClientProvider>
            <AuthProvider>
              <PlayerProvider>{children}</PlayerProvider>
            </AuthProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
