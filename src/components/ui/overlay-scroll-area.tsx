"use client";

import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
import type { ElementType, ReactNode } from "react";

type OverlayScrollAreaProps<T extends ElementType = "div"> = {
  element?: T;
  className?: string;
  children: ReactNode;
  inert?: boolean;
  "aria-hidden"?: boolean;
};

export function OverlayScrollArea<T extends ElementType = "div">({
  element,
  className,
  children,
  inert,
  "aria-hidden": ariaHidden,
}: OverlayScrollAreaProps<T>) {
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
