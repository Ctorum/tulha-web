"use client";

import { useState } from "react";
import { iconFor, sectionIcon } from "@/lib/icons";

export function ItemIcon({ name, section, size = 40 }: { name: string; section: string; size?: number }) {
  const want = iconFor(name, section);
  const [failed, setFailed] = useState<string | null>(null);
  const [dead, setDead] = useState(false);
  const fallback = sectionIcon(section);
  const src = failed === want ? fallback : want;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      style={{ imageRendering: "pixelated", visibility: dead ? "hidden" : undefined }}
      onError={() => (src === fallback ? setDead(true) : setFailed(src))}
    />
  );
}
