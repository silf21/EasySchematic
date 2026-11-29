import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("overall pack list totals rooms and exports the same supplier-separated quantities", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("easyschematic-skip-landing", "1"));
  await page.goto("/"); await expect(page.locator(".react-flow")).toBeVisible({ timeout: 30000 });
  const fixture = { version: 48, name: "Overall", titleBlock: { date: "29.11.2026", drawingTitle: "LICHT" }, nodes: [
    ...["a", "b"].map((id, i) => ({ id, type: "room", position: { x: i * 500, y: 50 }, style: { width: 400, height: 300 }, data: { label: id } })),
    ...["a", "b", "a"].map((parentId, i) => ({ id: `d${i}`, type: "device", parentId, position: { x: 50, y: 50 + i * 50 }, data: { label: `Decoder ${i}`, model: "Decoder", deviceType: "generic", manufacturer: "Generic", modelNumber: "32", supplier: i === 2 ? "B" : "A", ports: [{ id: "in", label: "In", direction: "input", signalType: "dmx", connectorType: "xlr-3" }, { id: "out", label: "Out", direction: "output", signalType: "dmx", connectorType: "xlr-3" }] } })),
    { id: "adapter", type: "device", position: { x: 900, y: 50 }, data: { label: "Adapter", model: "Adapter", deviceType: "adapter", supplier: "A", ports: [] } },
  ], edges: [{ id: "c", source: "d0", target: "d1", sourceHandle: "out", targetHandle: "in", data: { signalType: "dmx", cableLength: "10m", supplier: "A" } }] };
  await page.locator('input[type=file][accept=".json"]').first().setInputFiles({ name: "overall.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("easyschematic:open-reports", { detail: "packListOverall" })));
  const table = page.locator('[data-report-table="overallMaterials"]');
  await expect(table.locator("tbody tr")).toHaveCount(4);
  await expect(table.locator("tbody tr").filter({ hasText: "Adapter" })).toHaveCount(1);
  await expect(table.locator("tbody tr").filter({ hasText: "10m" })).toHaveCount(1);
  await expect(table.locator("tbody tr").filter({ hasText: "Decoder" }).filter({ hasText: "A" })).toContainText("2×");
  const download = page.waitForEvent("download"); await page.getByRole("button", { name: "CSV", exact: true }).click(); const csv = await download;
  expect(csv.suggestedFilename()).toBe("20261129_LICHT_Pack List Overall.csv");
  const content = await readFile((await csv.path())!, "utf8");
  expect(content).toContain("Qty,Material,Manufacturer,Model #,Unit Cost,Ext. Cost,Supplier");
  expect(content).not.toContain("DEVICE LIST");
  await expect(page.getByRole("button", { name: "Cables", exact: true })).toHaveCount(0);
  expect(content.split(/\r?\n/).filter(row => row.includes(",Decoder,")).map(row => row.split(",")[0]).sort()).toEqual(["1", "2"]);
  await page.getByRole("button", { name: "PDF", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Print Preview" })).toBeVisible();
  await expect(page.getByTestId("report-preview-row").filter({ hasText: "Decoder" })).toHaveCount(2);
  const pdf = page.waitForEvent("download"); await page.getByRole("button", { name: "Export PDF", exact: true }).click();
  expect((await pdf).suggestedFilename()).toBe("20261129_LICHT_Pack List Overall.pdf");
});
