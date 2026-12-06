import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh w-screen flex-col overflow-hidden bg-background text-foreground md:h-screen">
      <Header />
      <div className="relative flex flex-1 flex-col overflow-hidden font-sans md:flex-row">
        <SettingsNav />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-255 px-4 pt-5 pb-24 sm:px-8 md:px-12 md:pt-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
