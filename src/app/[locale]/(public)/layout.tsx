import type { ReactNode } from "react";
import { ContentFooter } from "@/components/layout/content-footer";
import { Header } from "@/components/layout/header";
import { NowPlayingPanel } from "@/components/layout/now-playing-panel";
import { Sidebar } from "@/components/layout/sidebar";
import { WebPlayer } from "@/components/layout/web-player";
import { OverlayScrollArea } from "@/components/ui/overlay-scroll-area";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid h-screen w-screen grid-cols-[auto_1fr_auto] grid-rows-[auto_1fr_auto] overflow-hidden">
      <Header />
      <Sidebar />
      <OverlayScrollArea element="main" className="min-h-0 min-w-0 overflow-y-auto px-8 py-7">
        <div className="space-y-12">
          {children}
          <ContentFooter />
        </div>
      </OverlayScrollArea>
      <NowPlayingPanel />
      <WebPlayer />
    </div>
  );
}
