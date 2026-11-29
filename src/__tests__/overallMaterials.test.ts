import { expect, it } from "vitest";
import { overallMaterials, overallMaterialsCsv, overallMaterialsTableData } from "../overallMaterials";
import type { PackListData } from "../packList";

it("places devices, cards, adapters, accessories, racks and cables in one supplier-aware table", () => {
  const raw: PackListData = {
    devices: [{ model: "Decoder", manufacturer: "A", modelNumber: "32", room: "Room", count: 2, deviceType: "generic", supplier: "Rental", unitCost: 10, powerDrawW: 0, serialNumbers: [], notes: [], spareCount: 0, cards: [{ cardLabel: "Card", manufacturer: "A", modelNumber: "C", count: 2, cardUnitCost: 3 }] }],
    adapters: [{ model: "Adapter", manufacturer: "A", modelNumber: "X", room: "Room", count: 1, supplier: "Rental", unitCost: 5 }],
    accessories: [{ model: "Accessory", accessoryType: "other", room: "Room", count: 3, integratedWithCable: false, supplier: "Rental", unitCost: 1 }],
    racks: [{ label: "Rack", rackType: "floor", heightU: 10, room: "Room", count: 1, unitCost: 100 }],
    cables: [], summary: [
      { cableType: "XLR", signalType: "DMX", cableLength: "10m", route: "a", count: 2, supplier: "Rental", unitCost: 4 },
      { cableType: "XLR", signalType: "DMX", cableLength: "10m", route: "b", count: 3, supplier: "Rental", unitCost: 4 },
      { cableType: "XLR", signalType: "DMX", cableLength: "5m", route: "b", count: 1, supplier: "Rental", unitCost: 2 },
      { cableType: "XLR", signalType: "DMX", cableLength: "10m", route: "b", count: 1, supplier: "Other", unitCost: 4 },
    ],
  };
  const before = JSON.stringify(raw), rows = overallMaterials(raw);
  expect(rows).toHaveLength(8);
  expect(rows.find(row => row.material === "XLR · DMX · 10m" && row.supplier === "Rental")).toMatchObject({ count: 5, extCost: 20 });
  expect(rows.reduce((sum, row) => sum + row.extCost, 0)).toBe(160);
  const csv = overallMaterialsCsv(rows);
  expect(csv).toContain("Qty,Material,Manufacturer,Model #,Unit Cost,Ext. Cost,Supplier");
  expect(csv).not.toMatch(/DEVICE LIST|ADAPTERS|CABLE LIST/);
  const pdf = overallMaterialsTableData(rows);
  expect(pdf).toHaveLength(1); expect(pdf[0].rows).toHaveLength(rows.length);
  expect(JSON.stringify(raw)).toBe(before);
});
