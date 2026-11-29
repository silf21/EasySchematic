import type { CSSProperties } from "react";

/** Shared appearance for cable IDs and lengths on ordinary and patch-section wires. */
export function cableBadgeStyle(signalColor: string): CSSProperties {
  return {
    position: "absolute", pointerEvents: "none", fontSize: 9,
    fontFamily: "Inter, system-ui, sans-serif", fontWeight: 600,
    color: "#374151", background: "rgba(255,255,255,0.92)",
    padding: "0 3px", borderRadius: 2, whiteSpace: "nowrap",
    border: `1px solid ${signalColor}`,
  };
}
