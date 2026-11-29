import { useSchematicStore } from "./store";

export function buildExportFilename(filename: string, info: { date?: string; drawingTitle?: string }): string {
  const clean = (value: string) => Array.from(value, char => char.charCodeAt(0) < 32 ? "-" : char).join("").replace(/[<>:"/\\|?*]/g, "-").trim().replace(/[. ]+$/g, "");
  const rawDate = info.date?.trim() ?? "";
  const date = rawDate.replace(/^(\d{2})\.(\d{2})\.(\d{4})(?=\s|$)/, "$3$2$1").replace(/^(\d{4})-(\d{2})-(\d{2})(?=\s|$)/, "$1$2$3");
  return [date, info.drawingTitle ?? "", filename].map(clean).filter(Boolean).join("_");
}
/** Apply current Show Info at download time; retain legacy names when it is empty. */
export function exportFilename(previous: string, exportName?: string): string {
  const { titleBlock, schematicName } = useSchematicStore.getState();
  if (!titleBlock.date?.trim() && !titleBlock.drawingTitle?.trim()) return buildExportFilename(previous, {});
  const prefix = [schematicName, schematicName.replace(/[^a-zA-Z0-9-_ ]/g, "")].map(name => `${name} - `).find(name => previous.startsWith(name));
  return buildExportFilename(exportName ?? (prefix ? previous.slice(prefix.length) : previous), titleBlock);
}
