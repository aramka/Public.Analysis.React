import React from "react";
import {
  DataPointTree,
  DataPointVisual
} from "./models/data-points-viewer-models";

interface DataPointTreeBranchProps {
  nodeId: string;
  tree: DataPointTree["tree"];
  onOpenVisual: (dataPointName: string, visual: DataPointVisual) => void;
}

export const DataPointTreeBranch: React.FC<DataPointTreeBranchProps> = ({
  nodeId,
  tree,
  onOpenVisual
}) => {
  const node = tree[nodeId];
  if (!node) {
    return null;
  }

  const children = Object.entries(node.dataPointNode.children ?? {})
    .sort(([, left], [, right]) => left.order - right.order)
    .map(([childId]) => childId);

  const visualButtons = (
    <span>
      {node.visuals.map((visual) => (
        <button
          key={`${nodeId}-${visual}`}
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpenVisual(node.dataPointNode.id, visual);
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
          <span>{node.dataPointNode.label}</span>
          {visualButtons}
        </div>
      </li>
    );
  }

  return (
    <li>
      <details>
        <summary>
          <span>{node.dataPointNode.label}</span>
          {visualButtons}
        </summary>
        <ul>
          {children.map((childId) => tree[childId]
            ? (
              <DataPointTreeBranch
                key={childId}
                nodeId={childId}
                tree={tree}
                onOpenVisual={onOpenVisual}
              />
            )
            : <li key={childId}>Not found in tree: {childId}</li>)}
        </ul>
      </details>
    </li>
  );
};
