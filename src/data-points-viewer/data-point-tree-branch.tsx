import React from "react";
import {
  ApiDataPointTreeResult,
  DataPointVisual
} from "./models/data-points-viewer-models";

interface DataPointTreeBranchProps {
  nodeId: string;
  tree: ApiDataPointTreeResult["tree"];
  onOpenVisual: (dataPointName: string, visual: DataPointVisual) => void;
  label?: string;
}

export const DataPointTreeBranch: React.FC<DataPointTreeBranchProps> = ({
  nodeId,
  tree,
  onOpenVisual,
  label
}) => {
  const node = tree[nodeId];
  if (!node) {
    return null;
  }

  const rawChildren = node.factNode.children;
  const childrenList = Array.isArray(rawChildren)
    ? rawChildren
    : Object.values(rawChildren ?? {});
  const children = childrenList
    .map((child) => ({
      ...child,
      label: child.label || tree[child.id]?.factNode.label || child.id
    }))
    .sort((left, right) => left.order - right.order)
    .map((child) => ({
      ...child,
      uniqueKey: `${child.id}${child.order}${child.label}`
    }));

  const displayLabel = label || node.factNode.label || node.factNode.name;
  const visualButtons = (
    <span>
      {node.visuals.map((visual) => (
        <button
          key={`${nodeId}-${visual}`}
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenVisual(node.factNode.name, visual);
          }}
        >
          {visual}
        </button>
      ))}
    </span>
  );

  if (children.length === 0) {
    return (
      <li>
        <div>
          <span>{displayLabel}</span>
          {visualButtons}
        </div>
      </li>
    );
  }

  return (
    <li>
      <details>
        <summary>
          <span>{displayLabel}</span>
          {visualButtons}
        </summary>
        <ul>
          {children.map((child) => tree[child.id]
            ? (
              <DataPointTreeBranch
                key={child.uniqueKey}
                nodeId={child.id}
                tree={tree}
                onOpenVisual={onOpenVisual}
                label={child.label}
              />
            )
            : <li key={child.uniqueKey}>Not found in tree: {child.id} | {child.label}</li>)}
        </ul>
      </details>
    </li>
  );
};
