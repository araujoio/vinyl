"use client";

import { Home, Library, Plus, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAuth } from "@/context/auth-context";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

export function MobileBottomNav() {
  const t = useTranslations("Sidebar");
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const handleFriends = () => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  };

  const handleCreate = () => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  };

  const isHome = pathname === "/";
  const isLibrary = pathname.startsWith("/library");

  return (
    <nav
      aria-label="Mobile navigation"
      className="z-40 col-span-1 grid h-14 grid-cols-4 items-center border-t border-black/8 bg-neutral-200/95 px-1 backdrop-blur-md select-none lg:hidden dark:border-white/8 dark:bg-black/95 amoled:bg-[#121212]"
    >
      <Link
        href="/"
        className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
          isHome
            ? "text-foreground"
            : "text-neutral-500 hover:text-foreground dark:text-neutral-400"
        }`}
      >
        <Home className="h-5 w-5" strokeWidth={isHome ? 2.4 : 1.9} />
        <span className="max-w-full truncate px-0.5">{t("mobileHome")}</span>
      </Link>

      <Link
        href="/library"
        className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium transition-colors ${
          isLibrary
            ? "text-foreground"
            : "text-neutral-500 hover:text-foreground dark:text-neutral-400"
        }`}
      >
        <Library className="h-5 w-5" strokeWidth={isLibrary ? 2.4 : 1.9} />
        <span className="max-w-full truncate px-0.5">{t("mobileLibrary")}</span>
      </Link>

      <button
        type="button"
        onClick={handleFriends}
        className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400"
      >
        <Users className="h-5 w-5" strokeWidth={1.9} />
        <span className="max-w-full truncate px-0.5">{t("mobileFriends")}</span>
      </button>

      <button
        type="button"
        onClick={handleCreate}
        className="flex cursor-pointer flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-medium text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400"
      >
        <Plus className="h-5 w-5" strokeWidth={2} />
        <span className="max-w-full truncate px-0.5">{t("mobileCreate")}</span>
      </button>
    </nav>
  );
}
