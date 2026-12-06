import type { ReactNode } from "react";
import { ContentFooter } from "@/components/layout/content-footer";
import { Header } from "@/components/layout/header";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { NowPlayingPanel } from "@/components/layout/now-playing-panel";
import { Sidebar } from "@/components/layout/sidebar";
import { WebPlayer } from "@/components/layout/web-player";
import { OverlayScrollArea } from "@/components/ui/overlay-scroll-area";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-dvh w-screen grid-cols-1 grid-rows-[auto_1fr_auto_auto] overflow-hidden lg:h-screen lg:grid-cols-[auto_1fr_auto] lg:grid-rows-[auto_1fr_auto]">
      <Header />
      <Sidebar />
      <OverlayScrollArea
        element="main"
        className="min-h-0 min-w-0 overflow-y-auto px-4 py-5 sm:px-6 md:px-8 md:py-7"
      >
        <div className="space-y-8 md:space-y-12">
          {children}
          <ContentFooter />
        </div>
      </OverlayScrollArea>
      <NowPlayingPanel />
      <WebPlayer />
      <MobileBottomNav />
    </div>
  );
}
