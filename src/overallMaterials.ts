import { cableUnitCost, csvRow, overallPackList, type PackListData } from "./packList";
import { supplierKey } from "./suppliers";
import type { ReportColumnDef } from "./reportLayout";

export interface OverallMaterial {
  count: number; material: string; manufacturer: string; modelNumber: string;
  supplier: string; unitCost: number; extCost: number;
}
export const OVERALL_MATERIAL_COLUMNS: ReportColumnDef[] = [
  { key: "count", header: "Qty", widthMm: 12, visible: true },
  { key: "material", header: "Material", widthMm: 65, visible: true },
  { key: "manufacturer", header: "Manufacturer", widthMm: 25, visible: true },
  { key: "modelNumber", header: "Model #", widthMm: 30, visible: true },
  { key: "unitCost", header: "Unit Cost", widthMm: 20, visible: true },
  { key: "extCost", header: "Ext. Cost", widthMm: 20, visible: true },
  { key: "supplier", header: "Supplier", widthMm: 30, visible: true },
];
/** One procurement table without material-category sections. */
export function overallMaterials(raw: PackListData, cableCosts?: Record<string, number>): OverallMaterial[] {
  const data = overallPackList(raw), totals = new Map<string, OverallMaterial>();
  const add = (count: number, material: string, manufacturer = "", modelNumber = "", supplier = "", unitCost = 0) => {
    const key = JSON.stringify([material, manufacturer, modelNumber, supplierKey(supplier), unitCost]);
    const current = totals.get(key);
    if (current) { current.count += count; current.extCost += count * unitCost; }
    else totals.set(key, { count, material, manufacturer, modelNumber, supplier, unitCost, extCost: count * unitCost });
  };
  for (const d of data.devices) {
    add(d.count, d.model, d.manufacturer, d.modelNumber, d.supplier, d.unitCost);
    for (const c of d.cards) add(c.count, c.cardLabel, c.manufacturer, c.modelNumber, d.supplier, c.cardUnitCost);
  }
  for (const a of data.adapters) add(a.count, a.model, a.manufacturer, a.modelNumber, a.supplier, a.unitCost);
  for (const a of data.accessories) add(a.count, a.model, "", "", a.supplier, a.unitCost);
  for (const r of data.racks) add(r.count, r.label, "", "", "", r.unitCost);
  for (const c of data.summary) add(c.count, [c.cableType, c.signalType, c.cableLength].filter(Boolean).join(" · "), "", "", c.supplier, cableUnitCost(c, cableCosts));
  return [...totals.values()].sort((a, b) => a.material.localeCompare(b.material, undefined, { numeric: true }) || a.supplier.localeCompare(b.supplier));
}
export function overallMaterialsCsv(rows: OverallMaterial[]): string {
  return "\uFEFF" + [csvRow(OVERALL_MATERIAL_COLUMNS.map(c => c.header)), ...rows.map(row => csvRow(OVERALL_MATERIAL_COLUMNS.map(c => String(row[c.key as keyof OverallMaterial] ?? ""))))].join("\n");
}
export function overallMaterialsTableData(rows: OverallMaterial[]) {
  return [{ id: "overallMaterials", rows: rows.map(row => Object.fromEntries(OVERALL_MATERIAL_COLUMNS.map(c => [c.key, String(row[c.key as keyof OverallMaterial] ?? "")])) ) }];
}
