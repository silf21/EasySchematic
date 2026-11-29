import { it, expect } from "vitest";
import { computePackList, overallPackList, buildPackListCsv, getPackListTableData } from "../packList";
import { createDefaultPackListLayout } from "../reportLayout";
import type { SchematicNode } from "../types";

it("aggregates room rows while preserving suppliers, cable lengths, costs and source data", () => {
  const nodes: SchematicNode[] = [
    ...["a", "b"].map(id => ({ id, type: "room" as const, position: { x: 0, y: 0 }, data: { label: id } })),
    ...["a", "b", "a"].map((parentId, i) => ({ id: `d${i}`, type: "device" as const, parentId, position: { x: 0, y: 0 }, data: { label: `Decoder ${i}`, model: "Decoder", manufacturer: "Generic", modelNumber: "32", deviceType: "generic", supplier: i === 2 ? "B" : "A", unitCost: 10, ports: [] } })),
  ];
  const raw = computePackList(nodes, []);
  raw.summary = [
    { cableType: "XLR", signalType: "DMX", cableLength: "10m", route: "a", supplier: "A", count: 2 },
    { cableType: "XLR", signalType: "DMX", cableLength: "10m", route: "b", supplier: "A", count: 3 },
    { cableType: "XLR", signalType: "DMX", cableLength: "5m", route: "b", supplier: "A", count: 1 },
  ];
  raw.adapters = ["a", "b"].map(room => ({ model: "Adapter", manufacturer: "", modelNumber: "", supplier: "A", room, count: 1 }));
  const snapshot = JSON.stringify(raw);
  const total = overallPackList(raw);
  expect(total.devices).toHaveLength(2);
  expect(total.devices.find(d => d.supplier === "A")?.count).toBe(2);
  expect(total.devices.every(d => d.room === "")).toBe(true);
  expect(total.summary.find(c => c.cableLength === "10m")?.count).toBe(5);
  expect(total.adapters[0].count).toBe(2);
  expect(JSON.stringify(raw)).toBe(snapshot);
  const csv = buildPackListCsv(total, "Show", undefined, undefined, "today", "Pack List Overall");
  expect(csv).toContain("Pack List Overall — Show");
  expect(csv).toContain("2,Decoder,Generic,32,generic,,10.00,20.00");
  const table = getPackListTableData(total, createDefaultPackListLayout());
  expect(table.find(t => t.id === "devices")?.rows.filter(r => !r._rowKind)).toHaveLength(2);
});
