import { describe, it, expect } from "vitest";
import { physicalConnectionStyle } from "../connectionAppearance";
import { signalCssColor } from "../typeRegistry";

describe("physical connection appearance", () => {
  it("uses signal-colored dashes for direct attachments", () => {
    expect(physicalConnectionStyle({ signalType: "dmx", directAttach: true })).toEqual({ stroke: signalCssColor("dmx"), strokeDasharray: "6 4" });
  });
  it("gives installed supplier precedence including normalization", () => {
    expect(physicalConnectionStyle({ signalType: "dmx", directAttach: true, supplier: " festinstalliert " })).toEqual({ stroke: "#9ca3af", strokeDasharray: "6 4" });
    expect(physicalConnectionStyle({ supplier: "Festinstalliert" })).toEqual({ stroke: "#9ca3af", strokeDasharray: "6 4" });
  });
  it("leaves ordinary cable styles alone", () => {
    expect(physicalConnectionStyle({ supplier: "Rental", signalType: "dmx" })).toBeUndefined();
  });
});
