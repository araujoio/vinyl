import { redirect } from "@/i18n/navigation";

export default async function SettingsIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const [{ locale }, { tab }] = await Promise.all([params, searchParams]);

  switch (tab) {
    case "appearance":
    case "theme":
      redirect({ href: "/settings/appearance", locale });
      break;
    case "language":
    case "idioma":
    case "locale":
      redirect({ href: "/settings/language", locale });
      break;
    case "notifications":
      redirect({ href: "/settings/notifications", locale });
      break;
    case "playback":
    case "audio":
      redirect({ href: "/settings/playback", locale });
      break;
    case "privacy":
    case "security":
      redirect({ href: "/settings/privacy", locale });
      break;
    default:
      redirect({ href: "/settings/account", locale });
      break;
  }
}
