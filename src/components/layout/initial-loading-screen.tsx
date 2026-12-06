"use client";

import { Bricolage_Grotesque } from "next/font/google";
import { useEffect, useState } from "react";

const logoFont = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["800"],
});

export function InitialLoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      const navEntries = performance.getEntriesByType("navigation");
      const navType = (navEntries[0] as PerformanceNavigationTiming | undefined)?.type;
      const isReload =
        navType === "reload" ||
        (performance as unknown as { navigation?: { type?: number } }).navigation?.type === 1;
      const hasLoaded = sessionStorage.getItem("vinyl_app_loaded");
      const isFirstTime = !hasLoaded;

      if (!isFirstTime && !isReload) {
        const hideTimer = setTimeout(() => {
          setVisible(false);
        }, 0);
        return () => clearTimeout(hideTimer);
      }

      sessionStorage.setItem("vinyl_app_loaded", "true");
    } catch {
      // Fallback in case sessionStorage is not accessible
    }

    // Keep the logo sharp for 750ms to stabilize rendering and the DOM
    const fadeTimer = setTimeout(() => {
      setFading(true);
    }, 750);

    // Complete fade-out after 350ms and unmount the component (total ~1.1s smooth)
    const removeTimer = setTimeout(() => {
      setVisible(false);
    }, 1100);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-9999 flex items-center justify-center bg-background transition-opacity duration-350 ease-out pointer-events-none ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <span
        className={`${logoFont.className} select-none text-[38px] leading-none font-extrabold tracking-[-0.065em] text-neutral-300 dark:text-neutral-700 animate-pulse [animation-duration:1200ms]`}
      >
        vinyl
      </span>
    </div>
  );
}
