import React from "react";
import { getMessages } from "@/i18n";

export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  const { meta } = getMessages("en");

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="drGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#725cff" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="10" fill="url(#drGrad)" />
        <circle cx="18" cy="18" r="11" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
        <circle cx="18" cy="18" r="6.5" stroke="rgba(255,255,255,0.45)" strokeWidth="1.5" />
        <path
          d="M11.5 21.5C13.2 15.8 17.8 12.2 24 12.2C22.4 15.5 22.8 18.2 24.8 20.5C21.5 20.1 19 21 17 23.4C15.8 21.2 13.8 20.8 11.5 21.5Z"
          fill="#ffffff"
        />
        <circle cx="20.2" cy="15.8" r="1.2" fill="#725cff" />
      </svg>
      <span
        translate="no"
        className="notranslate"
        style={{
          fontWeight: 800,
          fontSize: 19,
          letterSpacing: "-0.02em",
          color: inverted ? "#ffffff" : "#111118",
        }}
      >
        {meta.brandName}
      </span>
    </span>
  );
}
