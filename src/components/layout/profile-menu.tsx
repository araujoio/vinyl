"use client";

import { useTheme } from "@wrksz/themes/client";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Languages,
  LogOut,
  Moon,
  Settings,
  User as UserIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { useAuth } from "@/context/auth-context";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

const SUPPORTED_LANGUAGES = [
  { code: "pt", label: "Português (Brasil)" },
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
  { code: "it", label: "Italiano" },
] as const;

type MenuView = "main" | "appearance" | "language";

export function ProfileMenu() {
  const t = useTranslations("Header");
  const currentLocale = useLocale();
  const { theme, setTheme } = useTheme<"light" | "dark" | "amoled">();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const { user, logout } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState<MenuView>("main");
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveView("main");
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setActiveView("main");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLanguageChange = (newLocale: string) => {
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
      setIsOpen(false);
      setActiveView("main");
    });
  };

  const getThemeDisplayName = () => {
    if (theme === "light") return "White";
    if (theme === "amoled") return "Amoled";
    return "Dark";
  };

  const getCurrentLanguageName = () => {
    const found = SUPPORTED_LANGUAGES.find((lang) => lang.code === currentLocale);
    return found ? found.label : "Português";
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div ref={menuRef} className="relative">
      {/* User Avatar Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => !prev);
          if (isOpen) setActiveView("main");
        }}
        aria-label={t("profile")}
        aria-expanded={isOpen}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-sm font-bold text-[#11001F] shadow-sm transition-transform hover:scale-105 active:scale-95"
      >
        {initial}
      </button>

      {/* Floating Profile & Fast Actions Menu */}
      {isOpen && (
        <div className="absolute top-12 right-0 z-50 w-76 overflow-hidden rounded-2xl border border-black/8 bg-white p-2 shadow-2xl transition-all duration-150 animate-in fade-in-0 zoom-in-95 dark:border-white/10 dark:bg-[#242424]">
          {/* Main View */}
          {activeView === "main" && (
            <div className="space-y-0.5">
              {/* User Identity Header */}
              {user && (
                <div className="flex items-center gap-3 px-3 py-2.5 mb-1 border-b border-black/6 dark:border-white/10">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF4EB8] text-sm font-bold text-[#11001F]">
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold text-neutral-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                      {user.email}
                    </p>
                  </div>
                </div>
              )}

              {/* My Profile / Account Link */}
              <Link
                href="/settings/account"
                onClick={() => setIsOpen(false)}
                className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <UserIcon className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                <span className="truncate">{t("myProfile")}</span>
              </Link>

              {/* Fast Action: Appearance */}
              <button
                type="button"
                onClick={() => setActiveView("appearance")}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <Moon className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">
                    {t("appearanceLabel")}: {getThemeDisplayName()}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              </button>

              {/* Fast Action: Language */}
              <button
                type="button"
                onClick={() => setActiveView("language")}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <Languages className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                  <span className="truncate">
                    {t("languageLabel")}: {getCurrentLanguageName()}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              </button>

              <div className="my-1.5 border-t border-black/6 dark:border-white/10" />

              {/* Advanced Settings Link */}
              <Link
                href="/settings/account"
                onClick={() => setIsOpen(false)}
                className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
              >
                <Settings className="h-4.5 w-4.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
                <span className="truncate">{t("advancedSettings")}</span>
              </Link>

              <div className="my-1.5 border-t border-black/6 dark:border-white/10" />

              {/* Logout Button */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  logout();
                }}
                className="flex w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-500/15"
              >
                <LogOut className="h-4.5 w-4.5 shrink-0" strokeWidth={1.8} />
                <span>{t("signout")}</span>
              </button>
            </div>
          )}

          {/* Appearance Sub-menu */}
          {activeView === "appearance" && (
            <div>
              <button
                type="button"
                onClick={() => setActiveView("main")}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left text-[13.5px] font-semibold text-neutral-900 transition-colors hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t("chooseAppearance")}</span>
              </button>
              <div className="my-1.5 border-t border-black/6 dark:border-white/10" />

              <div className="space-y-0.5">
                {[
                  { id: "dark" as const, label: "Dark" },
                  { id: "light" as const, label: "White" },
                  { id: "amoled" as const, label: "Amoled" },
                ].map((item) => {
                  const isSelected = theme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTheme(item.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                        isSelected
                          ? "bg-black/7 font-semibold text-foreground dark:bg-white/12 dark:text-white"
                          : "font-medium text-neutral-700 hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isSelected && <Check className="h-4 w-4 stroke-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Language Sub-menu */}
          {activeView === "language" && (
            <div>
              <button
                type="button"
                onClick={() => setActiveView("main")}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 py-2 text-left text-[13.5px] font-semibold text-neutral-900 transition-colors hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{t("chooseLanguage")}</span>
              </button>
              <div className="my-1.5 border-t border-black/6 dark:border-white/10" />

              <div className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const isSelected = currentLocale === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-[13.5px] transition-colors ${
                        isSelected
                          ? "bg-black/7 font-semibold text-foreground dark:bg-white/12 dark:text-white"
                          : "font-medium text-neutral-700 hover:bg-black/5 dark:text-[#f1f1f1] dark:hover:bg-white/10"
                      }`}
                    >
                      <span>{lang.label}</span>
                      {isSelected && <Check className="h-4 w-4 stroke-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
