import React from "react";
import { getPageVisual } from "@/lib/site-config";

export function PageVisualBanner({
  path,
  priority = false,
  compact = false,
}: {
  path: string;
  priority?: boolean;
  compact?: boolean;
}) {
  const visual = getPageVisual(path);

  return (
    <figure className={`page-visual-figure${compact ? " page-visual-compact" : ""}`}>
      <img
        src={visual.src}
        alt={visual.alt}
        width={1200}
        height={630}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </figure>
  );
}
