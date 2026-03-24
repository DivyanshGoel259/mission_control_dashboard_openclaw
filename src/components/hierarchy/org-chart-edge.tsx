"use client";

import { memo } from "react";
import { getBezierPath, type EdgeProps } from "@xyflow/react";

function OrgChartEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <path
      id={id}
      style={{
        strokeWidth: 2,
        stroke: "var(--muted-foreground)",
        opacity: 0.3,
        ...style,
      }}
      className="react-flow__edge-path transition-all duration-200 hover:!opacity-70"
      d={edgePath}
      markerEnd={markerEnd}
      fill="none"
    />
  );
}

export const OrgChartEdge = memo(OrgChartEdgeComponent);
