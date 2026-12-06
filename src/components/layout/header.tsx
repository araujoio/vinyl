import { Bricolage_Grotesque } from "next/font/google";
import { Suspense } from "react";
import { HeaderAuthActions } from "@/components/layout/header-auth-actions";
import { MobileLibraryButton } from "@/components/layout/mobile-library-button";
import { SearchPopover } from "@/components/layout/search-popover";
import { Link } from "@/i18n/navigation";

const logoFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["800"],
});

function SearchFallback() {
  return (
    <div className="h-10 w-full max-w-110 rounded-full bg-neutral-100 sm:h-11 dark:bg-[#242424]" />
  );
}

export function Header() {
  return (
    <header className="z-30 col-span-1 bg-background/95 backdrop-blur-md md:col-span-3">
      <div className="flex h-16 w-full items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-7">
          <MobileLibraryButton />
          <Link
            href="/"
            className={`${logoFont.className} shrink-0 select-none text-[26px] leading-none font-extrabold tracking-[-0.065em] text-foreground sm:text-[31px]`}
          >
            vinyl
          </Link>
          <Suspense fallback={<SearchFallback />}>
            <SearchPopover />
          </Suspense>
        </div>

        <HeaderAuthActions />
      </div>
    </header>
  );
}
