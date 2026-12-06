import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground">
      <Header />
      <div className="relative flex flex-1 overflow-hidden font-sans">
        <SettingsNav />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-255 px-6 sm:px-12 pt-8 pb-24">{children}</div>
        </main>
      </div>
    </div>
  );
}
