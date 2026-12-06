"use client";

import {
  KeyRound,
  Library,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Smartphone,
  Sparkles,
  User as UserIcon,
  UserPlus,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/auth-context";
import { Link } from "@/i18n/navigation";

export function AccountSettingsContent() {
  const t = useTranslations("Settings");
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div>
      {/* Standard tab header */}
      <div className="space-y-4 pb-6">
        <p className="text-[14px] font-medium text-neutral-800 dark:text-[#f1f1f1]">
          {t("account.title")}
        </p>
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-bold tracking-tight text-neutral-900 dark:text-[#f1f1f1]">
            {t("account.heading")}
          </h1>
          <p className="mt-1.5 text-[14px] text-neutral-500 dark:text-[#aaaaaa]">
            {t("account.subheading")}
          </p>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-white/12" />

      {/* Column content following Settings standard layout */}
      <div className="py-6 space-y-8">
        {/* Section 1: Account Status / Identification */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0">
            <p className="text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
              {t("account.accountStatus")}
            </p>
            <p className="text-xs text-neutral-500 dark:text-[#aaaaaa] mt-0.5">
              {isAuthenticated ? t("account.accountInfo") : t("account.guestStatus")}
            </p>
          </div>

          <div className="flex-1 max-w-2xl">
            {isAuthenticated && user ? (
              /* Authenticated view */
              <div className="rounded-2xl border border-neutral-200/80 bg-neutral-100/70 p-6 dark:border-white/10 dark:bg-[#181818]">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FF4EB8] text-lg font-bold text-[#11001F]">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="truncate text-[16px] font-bold text-neutral-900 dark:text-[#f1f1f1]">
                        {user.name}
                      </h3>
                    </div>
                    <p className="truncate text-[13.5px] text-neutral-500 dark:text-neutral-400">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-5 border-t border-neutral-200/80 dark:border-white/8">
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-neutral-300 px-5 py-2 text-[13.5px] font-bold text-foreground transition-all hover:border-red-500 hover:text-red-500 active:scale-95 dark:border-white/20"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t("account.dangerZoneDesc") ? "Sair da conta" : "Logout"}</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Guest view (Logged out) */
              <div className="rounded-2xl border border-neutral-200/80 bg-neutral-100/70 p-6 dark:border-white/10 dark:bg-[#181818]">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-neutral-700 dark:bg-white/10 dark:text-neutral-200">
                    <UserIcon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15.5px] font-bold text-neutral-900 dark:text-[#f1f1f1]">
                        {t("account.notConnected")}
                      </h3>
                      <span className="rounded-full bg-neutral-200/90 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                        {t("account.guestStatus")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {t("account.notConnectedDesc")}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-5 border-t border-neutral-200/80 dark:border-white/8">
                  <Link
                    href="/login"
                    className="flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2 text-[13.5px] font-bold text-background transition-opacity hover:opacity-90 active:opacity-80"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{t("account.login")}</span>
                  </Link>
                  <Link
                    href="/sign-up"
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-neutral-300 px-5 py-2 text-[13.5px] font-bold text-foreground transition-colors hover:border-foreground hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/5 active:opacity-80"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>{t("account.signup")}</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Divider line */}
        <div className="border-t border-neutral-200 dark:border-white/12" />

        {/* Section 2: Credentials and Security */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0">
            <p className="text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
              {t("account.security")}
            </p>
            <p className="text-xs text-neutral-500 dark:text-[#aaaaaa] mt-0.5">
              {t("account.securityDesc")}
            </p>
          </div>

          <div className="flex-1 max-w-2xl space-y-3">
            {/* Email */}
            <div className="flex items-center justify-between rounded-xl border border-neutral-200/70 bg-neutral-50/70 p-4 dark:border-white/8 dark:bg-[#181818]/60">
              <div className="flex items-center gap-3.5">
                <Mail className="h-4.5 w-4.5 text-neutral-400" />
                <div>
                  <p className="text-[13.5px] font-semibold text-neutral-900 dark:text-[#f1f1f1]">
                    {t("account.email")}
                  </p>
                  <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    {isAuthenticated && user ? user.email : "—"}
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-medium text-neutral-400 dark:text-neutral-500">
                {isAuthenticated ? t("account.edit") : t("account.loginToManage")}
              </span>
            </div>

            {/* Password */}
            <div className="flex items-center justify-between rounded-xl border border-neutral-200/70 bg-neutral-50/70 p-4 dark:border-white/8 dark:bg-[#181818]/60">
              <div className="flex items-center gap-3.5">
                <Lock className="h-4.5 w-4.5 text-neutral-400" />
                <div>
                  <p className="text-[13.5px] font-semibold text-neutral-900 dark:text-[#f1f1f1]">
                    {t("account.password")}
                  </p>
                  <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    ••••••••••••
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-medium text-neutral-400 dark:text-neutral-500">
                {isAuthenticated ? t("account.edit") : t("account.loginToManage")}
              </span>
            </div>

            {/* Two-factor authentication */}
            <div className="flex items-center justify-between rounded-xl border border-neutral-200/70 bg-neutral-50/70 p-4 dark:border-white/8 dark:bg-[#181818]/60">
              <div className="flex items-center gap-3.5">
                <KeyRound className="h-4.5 w-4.5 text-neutral-400" />
                <div>
                  <p className="text-[13.5px] font-semibold text-neutral-900 dark:text-[#f1f1f1]">
                    {t("account.twoFactor")}
                  </p>
                  <p className="text-[12.5px] text-neutral-500 dark:text-neutral-400">
                    {t("account.mfa")}
                  </p>
                </div>
              </div>
              <span className="text-[12px] font-medium text-neutral-400 dark:text-neutral-500">
                {isAuthenticated ? t("account.mfaAction") : t("account.loginToManage")}
              </span>
            </div>
          </div>
        </div>

        {/* Divider line */}
        <div className="border-t border-neutral-200 dark:border-white/12" />

        {/* Section 3: Account Benefits */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-12">
          <div className="w-52 shrink-0">
            <p className="text-[14px] font-medium text-neutral-900 dark:text-[#f1f1f1]">
              {t("account.benefitsTitle")}
            </p>
            <p className="text-xs text-neutral-500 dark:text-[#aaaaaa] mt-0.5">
              {t("account.benefitsDesc")}
            </p>
          </div>

          <div className="flex-1 max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-neutral-200/70 bg-neutral-50/70 p-4 dark:border-white/8 dark:bg-[#181818]/60">
              <Library className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
              <p className="mt-3 text-[13.5px] font-semibold text-neutral-900 dark:text-[#f1f1f1]">
                {t("account.benefit1Title")}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {t("account.benefit1Desc")}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/70 bg-neutral-50/70 p-4 dark:border-white/8 dark:bg-[#181818]/60">
              <Sparkles className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
              <p className="mt-3 text-[13.5px] font-semibold text-neutral-900 dark:text-[#f1f1f1]">
                {t("account.benefit2Title")}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {t("account.benefit2Desc")}
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200/70 bg-neutral-50/70 p-4 dark:border-white/8 dark:bg-[#181818]/60">
              <Smartphone className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
              <p className="mt-3 text-[13.5px] font-semibold text-neutral-900 dark:text-[#f1f1f1]">
                {t("account.benefit3Title")}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                {t("account.benefit3Desc")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
