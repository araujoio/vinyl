"use client";

import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import type { ReactNode } from "react";

type OverlayScrollElement = "div" | "main" | "aside" | "nav" | "section";

type OverlayScrollAreaProps = {
  element?: OverlayScrollElement;
  className?: string;
  children: ReactNode;
  inert?: boolean;
  "aria-hidden"?: boolean;
};

export function OverlayScrollArea({
  element = "div",
  className,
  children,
  inert,
  "aria-hidden": ariaHidden,
}: OverlayScrollAreaProps) {
  return (
    <OverlayScrollbarsComponent
      element={element}
      defer
      inert={inert}
      aria-hidden={ariaHidden}
      options={{
        scrollbars: {
          theme: "os-theme-vinyl",
          autoHide: "leave",
          autoHideDelay: 200,
          clickScroll: true,
        },
      }}
      className={className}
    >
      {children}
    </OverlayScrollbarsComponent>
  );
}
