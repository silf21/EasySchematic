import { expect, it, afterEach } from "vitest";
import { buildExportFilename, exportFilename } from "../exportFilename";
import { useSchematicStore } from "../store";
const initial = useSchematicStore.getState();
afterEach(() => useSchematicStore.setState(initial));
it("uses Show Info date and drawing title and removes invalid path characters", () => {
  expect(buildExportFilename("Cable Schedule.csv", { date: "29.11.2026", drawingTitle: "Licht/Bühne" })).toBe("20261129_Licht-Bühne_Cable Schedule.csv");
  expect(buildExportFilename("Schema.pdf", { date: "2026-11-29", drawingTitle: "LICHT" })).toBe("20261129_LICHT_Schema.pdf");
  expect(buildExportFilename("Schema.pdf", { drawingTitle: "LICHT" })).toBe("LICHT_Schema.pdf");
  expect(buildExportFilename("Schema.pdf", {})).toBe("Schema.pdf");
});
it("replaces legacy schematic prefixes and keeps the chosen export suffix", () => {
  useSchematicStore.setState({ schematicName: "Bühne", titleBlock: { ...initial.titleBlock, date: "29.11.2026", drawingTitle: "LICHT" } });
  expect(exportFilename("Bhne - Racks.pdf")).toBe("20261129_LICHT_Racks.pdf");
  expect(exportFilename("Bühne - Network Report.csv")).toBe("20261129_LICHT_Network Report.csv");
  expect(exportFilename("Bühne.json", "Schematic.json")).toBe("20261129_LICHT_Schematic.json");
  expect(exportFilename("Bühne.owned-gear.json", "Owned Gear.json")).toBe("20261129_LICHT_Owned Gear.json");
});
