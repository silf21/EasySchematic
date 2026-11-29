import { physicalConnectionStyle } from "../connectionAppearance";
import { cableBadgeStyle } from "../cableBadgeStyle";
import { patchLabelPosition } from "../patchReferenceLabels";
import { patchSectionStubEnds } from "../patchSectionStubs";
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from "@xyflow/react";
import { useSchematicStore } from "../store";
import { LINE_STYLE_DASHARRAY, type ConnectionEdge } from "../types";
import { includedInPackList } from "../suppliers";
import { signalCssColor } from "../typeRegistry";

export default function PatchReferenceEdge(props: EdgeProps<ConnectionEdge>) {
  const { id, data, selected, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition } = props;
  const route = useSchematicStore(s => s.routedEdges[id]);
  const jumps = useSchematicStore(s => s.showLineJumps);
  const showIds = useSchematicStore(s => s.showCableIdLabels);
  const showLengths = useSchematicStore(s => s.showCableLengthLabels);
  const nodes = useSchematicStore(s => s.nodes);
  const hidden = useSchematicStore(s => s.hiddenVirtualEdgeIds.has(id));
  const [fallback, labelX, labelY] = getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  if (hidden) return null;
  const fixed = !includedInPackList(data?.supplier);
  const path = (jumps && route?.svgPathWithHops) || route?.svgPath || fallback;
  const cableId = showIds && !data?.hideCableId ? data?.cableId : "";
  const length = showLengths ? data?.cableLength : "";
  const labelPosition = patchLabelPosition(route?.waypoints, { x: labelX, y: labelY });
  const style = { ...props.style, stroke: data?.color ?? props.style?.stroke ?? signalCssColor(data?.signalType ?? "custom"), strokeWidth: data?.directAttach ? 1 : selected ? 3 : 2, strokeDasharray: LINE_STYLE_DASHARRAY[data?.lineStyle ?? "solid"], ...physicalConnectionStyle(data) };
  if (data?.patchSectionStubbed) {
    const ends = patchSectionStubEnds({ ...props, sourceHandle: props.sourceHandleId, targetHandle: props.targetHandleId } as ConnectionEdge, nodes,
      { x: sourceX, y: sourceY, side: sourcePosition === "left" ? "left" : "right" },
      { x: targetX, y: targetY, side: targetPosition === "right" ? "right" : "left" });
    return <>{ends.map((end, i) => <BaseEdge key={i} id={`${id}:stub:${i}`} path={`M ${end.x} ${end.y} L ${end.endX} ${end.endY}`} interactionWidth={props.interactionWidth} style={style} />)}
      <EdgeLabelRenderer>{ends.map((end, i) => <div key={i} data-testid="patch-section-stub"
        data-pdf-target-node={i === 0 ? props.target : props.source}
        data-pdf-source-node={i === 0 ? props.source : props.target}
        data-pdf-target-handle={i === 0 ? props.targetHandleId : props.sourceHandleId}
        data-pdf-cable-id={data.cableId ?? ""} data-pdf-align={end.side === "left" ? "right" : "left"} className="nodrag nopan text-[9px] leading-3 bg-[var(--color-surface)] text-[var(--color-text)] border border-[var(--color-border)] rounded px-1 py-0.5 whitespace-nowrap"
        onContextMenu={event => {
          event.preventDefault(); event.stopPropagation();
          if (!data.patchReference) return;
          useSchematicStore.setState({ edgeContextMenu: { edgeId: data.patchReference.edgeId, segmentIndex: data.patchReference.segmentIndex, screenX: event.clientX, screenY: event.clientY, flowX: end.endX, flowY: end.endY } });
        }}
        style={{ position: "absolute", pointerEvents: "all", transform: `translate(${end.side === "right" ? "0" : "-100%"}, -50%) translate(${end.endX}px, ${end.endY}px)` }}>{end.text}</div>)}</EdgeLabelRenderer>
    </>;
  }
  return <>
    <BaseEdge id={id} path={path} interactionWidth={props.interactionWidth} style={style} />
    {!data?.directAttach && (cableId || length) && <EdgeLabelRenderer>
      {cableId && <div data-testid="patch-section-label" data-edge-id={id} style={{ ...cableBadgeStyle(String(style.stroke)), transform: `translate(-50%, -50%) translate(${labelPosition.x}px, ${labelPosition.y}px)` }}>{cableId}</div>}
      {length && <div data-testid="patch-section-length" data-edge-id={id} title="Double-click to set cable length"
        onDoubleClick={event => {
          event.stopPropagation();
          if (!data?.patchReference) return;
          useSchematicStore.setState({ edgeContextMenu: { edgeId: data.patchReference.edgeId, segmentIndex: data.patchReference.segmentIndex, screenX: event.clientX, screenY: event.clientY, flowX: labelPosition.x, flowY: labelPosition.y, initialEdit: "length" } });
        }}
        style={{ ...cableBadgeStyle(String(style.stroke)), pointerEvents: "auto", cursor: "pointer", transform: `translate(-50%, -50%) translate(${labelPosition.x}px, ${labelPosition.y + 14}px)` }}>{length}</div>}
      {fixed && <div data-testid="patch-section-installed" style={{ ...cableBadgeStyle(String(style.stroke)), transform: `translate(-50%, -50%) translate(${labelPosition.x}px, ${labelPosition.y + (length ? 28 : 14)}px)` }}>Festinstalliert</div>}
    </EdgeLabelRenderer>}
  </>;
}
