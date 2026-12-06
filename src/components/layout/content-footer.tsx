import { Globe } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function ContentFooter() {
  const t = await getTranslations("Footer");

  const primaryLinks = [
    { label: t("col1.signUpNews"), href: "/sign-up", isRoute: true },
    { label: t("col1.explorePremium"), href: "#premium" },
    { label: t("col1.featuresGuide"), href: "#features" },
    { label: t("col1.vinylForArtists"), href: "#artists" },
  ];

  const helpLinks = [
    t("help.generalQuestions"),
    t("help.audioQuality"),
    t("help.devices"),
    t("help.contactUs"),
  ];

  const aboutLinks = [t("about.purpose"), t("about.sustainability"), t("about.aboutInc")];

  return (
    <footer className="mt-10 border-t border-black/8 pt-8 pb-6 md:mt-16 md:pt-10 dark:border-white/8">
      {/* Main Multi-Column Navigation */}
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 pb-8 sm:grid-cols-2 md:gap-10 md:pb-10 lg:grid-cols-[1.2fr_1fr_1fr_auto]">
        {/* Column 1: Bold Direct Action Links */}
        <ul className="space-y-3 text-[13px] font-semibold text-foreground">
          {primaryLinks.map((item) => (
            <li key={item.label}>
              {item.isRoute ? (
                <Link href={item.href} className="transition-opacity hover:opacity-75">
                  {item.label}
                </Link>
              ) : (
                <a href={item.href} className="transition-opacity hover:opacity-75">
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        {/* Column 2: Help */}
        <div>
          <h3 className="mb-3.5 text-[13.5px] font-bold text-foreground">{t("help.title")}</h3>
          <ul className="space-y-2.5 text-[12.5px] text-neutral-500 dark:text-neutral-400">
            {helpLinks.map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                  className="transition-colors hover:text-foreground"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: About Vinyl */}
        <div>
          <h3 className="mb-3.5 text-[13.5px] font-bold text-foreground">{t("about.title")}</h3>
          <ul className="space-y-2.5 text-[12.5px] text-neutral-500 dark:text-neutral-400">
            {aboutLinks.map((item) => (
              <li key={item}>
                <a
                  href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                  className="transition-colors hover:text-foreground"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Country / Region Selector */}
        <div className="flex items-start sm:justify-start lg:justify-end">
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400"
          >
            <Globe className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{t("region")}</span>
          </button>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="flex flex-col justify-between gap-4 border-t border-black/8 pt-6 text-[11.5px] text-neutral-500 sm:flex-row sm:items-center dark:border-white/8 dark:text-neutral-400">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#privacy-policy" className="transition-colors hover:text-foreground">
            {t("privacyPolicy")}
          </a>
          <a href="#cookie-policy" className="transition-colors hover:text-foreground">
            {t("cookiePolicy")}
          </a>
          <a href="#terms-of-use" className="transition-colors hover:text-foreground">
            {t("termsOfUse")}
          </a>
        </div>

        <span>{t("copyright")}</span>
      </div>
    </footer>
  );
}
