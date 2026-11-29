import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("overall pack list totals rooms and exports the same supplier-separated quantities", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("easyschematic-skip-landing", "1"));
  await page.goto("/"); await expect(page.locator(".react-flow")).toBeVisible({ timeout: 30000 });
  const fixture = { version: 48, name: "Overall", nodes: [
    ...["a", "b"].map((id, i) => ({ id, type: "room", position: { x: i * 500, y: 50 }, style: { width: 400, height: 300 }, data: { label: id } })),
    ...["a", "b", "a"].map((parentId, i) => ({ id: `d${i}`, type: "device", parentId, position: { x: 50, y: 50 + i * 50 }, data: { label: `Decoder ${i}`, model: "Decoder", deviceType: "generic", manufacturer: "Generic", modelNumber: "32", supplier: i === 2 ? "B" : "A", ports: [] } })),
  ], edges: [] };
  await page.locator('input[type=file][accept=".json"]').first().setInputFiles({ name: "overall.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("easyschematic:open-reports", { detail: "packListOverall" })));
  const table = page.locator('[data-report-table="devices"]');
  await expect(table.locator("tbody tr")).toHaveCount(2);
  await expect(table.locator("tbody tr").filter({ hasText: "A" })).toContainText("2×");
  const download = page.waitForEvent("download"); await page.getByRole("button", { name: "CSV", exact: true }).click(); const csv = await download;
  expect(csv.suggestedFilename()).toBe("Overall - Pack List Overall.csv");
  const content = await readFile((await csv.path())!, "utf8");
  expect(content).toContain("Pack List Overall — Overall");
  expect(content.split(/\r?\n/).filter(row => row.includes(",Decoder,")).map(row => row.split(",")[0]).sort()).toEqual(["1", "2"]);
  await page.getByRole("button", { name: "PDF", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Print Preview" })).toBeVisible();
  await expect(page.getByTestId("report-preview-row").filter({ hasText: "Decoder" })).toHaveCount(2);
  const pdf = page.waitForEvent("download"); await page.getByRole("button", { name: "Export PDF", exact: true }).click();
  expect((await pdf).suggestedFilename()).toBe("Overall - Pack List Overall.pdf");
});
