import { test, expect } from "@playwright/test";

test("normal and patched connections share installed/direct style precedence", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("easyschematic-skip-landing", "1"));
  await page.goto("/"); await expect(page.locator(".react-flow")).toBeVisible({ timeout: 30000 });
  const ports = (direction: string) => Array.from({ length: 5 }, (_, i) => ({ id: `p${i}`, label: `DMX${i}`, direction, signalType: "dmx", directAttach: i === 0 && direction === "output" }));
  const fixture = { version: 48, name: "Styles", nodes: [
    { id: "s", type: "device", position: { x: 100, y: 100 }, data: { label: "Source", deviceType: "generic", ports: ports("output") } },
    { id: "t", type: "device", position: { x: 900, y: 100 }, data: { label: "Target", deviceType: "generic", ports: ports("input") } },
    ...["A", "B"].map(id => ({ id, type: "device", hidden: true, position: { x: 0, y: 0 }, data: { label: id, deviceType: "patch-panel", offCanvas: true, ports: [{ id: "p", label: "DMX", direction: "passthrough", signalType: "dmx" }] } })),
  ], edges: [
    { id: "patch", source: "s", target: "t", sourceHandle: "p0", targetHandle: "p0", data: { signalType: "dmx", patchHops: [{ panelNodeId: "A", portId: "p" }, { panelNodeId: "B", portId: "p" }], patchSegments: [{}, { supplier: "Festinstalliert" }, {}] } },
    ...[{}, { directAttach: true }, { supplier: "Festinstalliert" }, { supplier: "Festinstalliert", directAttach: true }].map((status, i) => ({ id: `n${i}`, source: "s", target: "t", sourceHandle: `p${i + 1}`, targetHandle: `p${i + 1}`, style: { stroke: i === 1 ? "#9ca3af" : "var(--color-dmx)" }, data: { signalType: "dmx", ...status } })),
  ] };
  await page.locator('input[type=file][accept=".json"]').first().setInputFiles({ name: "styles.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const line = (id: string) => page.locator(`.react-flow__edge[data-id="${id}"] .react-flow__edge-path`).first();
  await expect(line("n0")).toHaveCSS("stroke", "rgb(185, 28, 28)");
  for (const id of ["n1", "patch:patch-section:0"]) {
    await expect(line(id)).toHaveCSS("stroke", "rgb(185, 28, 28)"); await expect(line(id)).toHaveCSS("stroke-dasharray", "6px, 4px");
  }
  for (const id of ["n2", "n3", "patch:patch-section:1"]) {
    await expect(line(id)).toHaveCSS("stroke", "rgb(156, 163, 175)"); await expect(line(id)).toHaveCSS("stroke-dasharray", "6px, 4px");
  }
  await expect(line("patch:patch-section:2")).toHaveCSS("stroke", "rgb(185, 28, 28)");
  await page.reload(); await expect(line("n1")).toHaveCSS("stroke", "rgb(185, 28, 28)");
});
