import type { ConnectionData } from "./types";
import { includedInPackList } from "./suppliers";
import { signalCssColor } from "./typeRegistry";

/** Physical status overrides decorative styles, including legacy saved gray strokes. */
export function physicalConnectionStyle(data: Pick<ConnectionData, "supplier" | "directAttach" | "signalType"> | undefined) {
  if (!includedInPackList(data?.supplier)) return { stroke: "#9ca3af", strokeDasharray: "6 4" };
  if (data?.directAttach) return { stroke: signalCssColor(data.signalType ?? "custom"), strokeDasharray: "6 4" };
  return undefined;
}
