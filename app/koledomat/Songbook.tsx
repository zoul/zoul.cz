"use client";

import { type ReactNode, useState } from "react";

export default function Songbook({ children }: { children: ReactNode }) {
  const [showChords, setShowChords] = useState(false);

  return (
    <div data-chords={showChords ? "visible" : "hidden"}>
      <button
        type="button"
        className="chord-toggle"
        aria-label={showChords ? "Schovat akordy" : "Zobrazit akordy"}
        aria-pressed={showChords}
        onClick={() => setShowChords((visible) => !visible)}
      >
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24">
          <path
            d="M2.5 3h19m-19 6h19m-19 6h19m-19 6h19"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeOpacity="0.65"
          />
          <g fill="var(--color-cherry)" stroke="currentColor" strokeWidth="1.2">
            <ellipse cx="12" cy="6" rx="3.8" ry="1.85" />
            <ellipse cx="12" cy="12" rx="3.8" ry="1.85" />
            <ellipse cx="12" cy="18" rx="3.8" ry="1.85" />
          </g>
        </svg>
      </button>
      {children}
    </div>
  );
}
