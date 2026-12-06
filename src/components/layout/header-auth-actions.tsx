"use client";

import { useTranslations } from "next-intl";
import { GuestSettingsMenu } from "@/components/layout/guest-settings-menu";
import { ProfileMenu } from "@/components/layout/profile-menu";
import { useAuth } from "@/context/auth-context";
import { Link } from "@/i18n/navigation";

export function HeaderAuthActions() {
  const t = useTranslations("Header");
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex items-center gap-3">
      {/* Fast actions settings menu (Gear icon) - only visible when visitor is not logged in */}
      {!isAuthenticated && <GuestSettingsMenu />}

      {/* Conditional Authentication State */}
      {isAuthenticated ? (
        <ProfileMenu />
      ) : (
        <Link
          href="/login"
          title={t("logIn")}
          aria-label={t("logIn")}
          className="flex cursor-pointer items-center rounded-full bg-foreground px-4 py-1.5 text-[13.5px] font-bold text-background transition-opacity hover:opacity-90 active:opacity-80"
        >
          {t("logIn")}
        </Link>
      )}
    </div>
  );
}
