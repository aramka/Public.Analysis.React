import React, { useEffect, useRef, useState } from "react"
import {useAsync} from "../hooks/useAsync"
import {useParams} from "react-router"
import { EntityType } from "../models/entity-type";
import { TimeSeries } from "../time-series/time-series";
import { dataPointsService } from "./dataPointsService";
import { ViewActions } from "../view-actions/view-actions";
import { DataPointTreeBranch } from "./data-point-tree-branch";
import {
    ApiDataPointTreeResult,
    DataPointVisual,
    DataPointsViewerProps,
    SelectedDataPointVisual
} from "./models/data-points-viewer-models";
import "./data-points-viewer.css";

interface TreeDisplayItem {
    id: string;
    title: string;
    treeName: string;
    treeResult: ApiDataPointTreeResult | null;
    isOpen: boolean;
    loading: boolean;
    error: string | null;
}

const normalizeTreeIdentifier = (value: string): string =>
    value.replace(/[\s_-]+/g, "").toLowerCase();

export const DataPointsViewer: React.FC<DataPointsViewerProps> = ({
    entityType = EntityType.Ticker,
    onViewsChanged,
    entity: entityProp
}) =>{
    const [selectedVisual, setSelectedVisual] = useState<SelectedDataPointVisual | null>(null);
    const [treeItems, setTreeItems] = useState<TreeDisplayItem[]>([]);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const routeParams = useParams();
    const entity = entityProp ?? routeParams.entity ?? "";

    const {data:serviceResponse, loading:dataPointTreeLoading, error:dataPointTreeError} = useAsync(
        () => entity
            ? dataPointsService.fetchDefaultTree(entityType, entity)
            : Promise.resolve({ responseData: null, validationErrors: [] })
    );

    useEffect(() => {
        const defaultTreeResponse = serviceResponse?.responseData;
        const defaultTree = defaultTreeResponse?.defaultTree;
        if (!defaultTree) {
            setTreeItems([]);
            return;
        }

        const normalizedDefaultName = normalizeTreeIdentifier(defaultTree.description);
        const remainingTreeNames = (defaultTreeResponse.allTreeNames ?? []).filter(
            (treeName) => !normalizedDefaultName || normalizeTreeIdentifier(treeName) !== normalizedDefaultName
        );

        setTreeItems([
            {
                id: "__default__",
                title: defaultTree.description || "Default Tree",
                treeName: defaultTree.description || "default",
                treeResult: defaultTree,
                isOpen: true,
                loading: false,
                error: null
            },
            ...remainingTreeNames.map((treeName) => ({
                id: `tree:${treeName}`,
                title: treeName,
                treeName,
                treeResult: null,
                isOpen: false,
                loading: false,
                error: null
            }))
        ]);
    }, [serviceResponse]);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || !selectedVisual) {
            return;
        }

        dialog.showModal();
        return () => {
            dialog.close();
        };
    }, [selectedVisual]);

    const handleTreeSummaryClick = async (item: TreeDisplayItem) => {
        if (item.loading) {
            return;
        }

        if (item.treeResult !== null) {
            setTreeItems((currentItems) =>
                currentItems.map((current) =>
                    current.id === item.id
                        ? { ...current, isOpen: !current.isOpen }
                        : current
                )
            );
            return;
        }

        setTreeItems((currentItems) =>
            currentItems.map((current) =>
                current.id === item.id
                    ? { ...current, isOpen: true, loading: true, error: null }
                    : current
            )
        );

        try {
            const response = await dataPointsService.getTree(entityType, entity, item.treeName);
            if (!response.responseData) {
                const errorMessage = response.validationErrors.join(", ") || "No data point tree available.";
                setTreeItems((currentItems) =>
                    currentItems.map((current) =>
                        current.id === item.id
                            ? { ...current, loading: false, error: errorMessage }
                            : current
                    )
                );
                return;
            }

            const loadedTree = response.responseData;
            setTreeItems((currentItems) =>
                currentItems.map((current) =>
                    current.id === item.id
                        ? {
                            ...current,
                            title: loadedTree.description || current.title,
                            treeResult: loadedTree,
                            isOpen: true,
                            loading: false,
                            error: null
                        }
                        : current
                )
            );
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to load data point tree";
            setTreeItems((currentItems) =>
                currentItems.map((current) =>
                    current.id === item.id
                        ? { ...current, loading: false, error: errorMessage }
                        : current
                )
            );
        }
    };

    if(!entity)
        return (<h1>No entity provided</h1>)

    if (dataPointTreeLoading) {
        return <div style={{ padding: "24px", color: "#666" }}>Loading data point tree...</div>;
    }

    if (dataPointTreeError) {
        return <div style={{ padding: "24px", color: "#ef4444" }}>Error: {dataPointTreeError.message}</div>;
    }

    if(!serviceResponse?.responseData) {
        return <div style={{ padding: "24px", color: "#666" }}>No data point tree available.</div>;
    }

    return (
        <div>
            {treeItems.map((item) => {
                const roots = item.treeResult
                    ? Object.entries(item.treeResult.tree).filter(
                        ([, node]) => !node.factNode.parentId || !(node.factNode.parentId in item.treeResult!.tree)
                    )
                    : [];

                return (
                    <details key={item.id} open={item.isOpen}>
                        <summary
                            className="data-points-viewer__tree-toggle"
                            onClick={(event) => {
                                event.preventDefault();
                                void handleTreeSummaryClick(item);
                            }}
                        >
                            <span className="data-points-viewer__tree-summary" role="heading" aria-level={2}>
                                {item.treeResult?.description || item.title || "Data Point Tree"}
                            </span>
                        </summary>
                        {item.isOpen && (
                            <section>
                                {item.loading && (
                                    <div style={{ padding: "8px 0", color: "#666" }}>Loading tree...</div>
                                )}
                                {item.error && (
                                    <div style={{ padding: "8px 0", color: "#ef4444" }}>Error: {item.error}</div>
                                )}
                                {item.treeResult && (
                                    <ul>
                                        {roots.map(([key, node]) => (
                                            <DataPointTreeBranch
                                                key={`${item.id}-${key}`}
                                                nodeId={node.factNode.id || key}
                                                tree={item.treeResult!.tree}
                                                onOpenVisual={(dataPointName, visual) => setSelectedVisual({ dataPointName, visual })}
                                                label={node.factNode.label}
                                            />
                                        ))}
                                    </ul>
                                )}
                            </section>
                        )}
                    </details>
                );
            })}
            {selectedVisual && (
                <dialog
                    ref={dialogRef}
                    className="data-points-viewer__dialog"
                    aria-label="Data point visualization"
                    onCancel={(event) => {
                        event.preventDefault();
                        setSelectedVisual(null);
                    }}
                    onClick={(event) => {
                        if (event.target === dialogRef.current) {
                            setSelectedVisual(null);
                        }
                    }}
                >
                    <button
                        type="button"
                        className="data-points-viewer__dialog-close"
                        onClick={() => setSelectedVisual(null)}
                    >
                        Close
                    </button>
                    <ViewActions
                        entity={entity}
                        entityType={entityType}
                        dataPointName={selectedVisual.dataPointName}
                        showRemoveFromEntityView={false}
                        showRemoveFromTickerView={false}
                        onViewsChanged={onViewsChanged}
                    />
                    {selectedVisual.visual === DataPointVisual.TimeSeries && (
                        <TimeSeries
                            entity={entity}
                            dataPointName={selectedVisual.dataPointName}
                            entityType={entityType}
                        />
                    )}
                </dialog>
            )}
        </div>
    );
};