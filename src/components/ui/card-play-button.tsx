"use client";

import { Play } from "lucide-react";
import { type PlayCollectionInput, usePlayer } from "@/context/player-context";

export function CardPlayButton({
  collection,
  ariaLabel,
  className,
}: {
  collection: PlayCollectionInput;
  ariaLabel?: string;
  className?: string;
}) {
  const { playCollection } = usePlayer();

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        playCollection(collection);
      }}
      className={className}
    >
      <Play className="ml-0.5 h-5 w-5 fill-current" strokeWidth={2} />
    </button>
  );
}
