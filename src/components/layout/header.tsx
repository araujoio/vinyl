import { Bricolage_Grotesque } from "next/font/google";
import { Suspense } from "react";
import { HeaderAuthActions } from "@/components/layout/header-auth-actions";
import { SearchPopover } from "@/components/layout/search-popover";
import { Link } from "@/i18n/navigation";

const logoFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["800"],
});

function SearchFallback() {
  return <div className="h-11 w-110 rounded-full bg-neutral-100 dark:bg-[#242424]" />;
}

export function Header() {
  return (
    <header className="z-30 col-span-3 bg-background/95 backdrop-blur-md">
      <div className="flex h-20 w-full items-center justify-between px-8">
        <div className="flex items-center gap-7">
          <Link
            href="/"
            className={`${logoFont.className} select-none text-[31px] leading-none font-extrabold tracking-[-0.065em] text-foreground`}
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
