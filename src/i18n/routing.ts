import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "pt", "es", "fr", "de", "it"],
  defaultLocale: "pt",
  localePrefix: "always",
});
