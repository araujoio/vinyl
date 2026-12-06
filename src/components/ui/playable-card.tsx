"use client";

import type { CSSProperties, ReactNode } from "react";
import { type PlayCollectionInput, usePlayer } from "@/context/player-context";

export function PlayableCard({
  collection,
  className,
  style,
  children,
}: {
  collection: PlayCollectionInput;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const { playCollection } = usePlayer();

  return (
    // biome-ignore lint/a11y/useSemanticElements: card container may wrap nested interactive buttons
    <div
      role="button"
      tabIndex={0}
      style={style}
      onClick={() => playCollection(collection)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          playCollection(collection);
        }
      }}
      className={className}
    >
      {children}
    </div>
  );
}
