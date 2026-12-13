import React, { useEffect, useRef, useState } from "react"
import {useAsync} from "../hooks/useAsync"
import {useParams} from "react-router"
import { EntityType } from "../models/entity-type";
import { TimeSeries } from "../time-series/time-series";
import { dataPointsService } from "./dataPointsService";
import { ViewActions } from "../view-actions/view-actions";
import { DataPointTreeBranch } from "./data-point-tree-branch";
import {
    DataPointTree,
    DataPointVisual,
    DataPointsViewerProps,
    SelectedDataPointVisual
} from "./models/data-points-viewer-models";
import "./data-points-viewer.css";

interface DataPointsViewerModel {
    id: string;
    // title: string;
    treeName: string;
    treeId: string | null;
    tree: DataPointTree | null;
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
    const [dataPointsViewerModels, setDataPointsViewerModels] = useState<DataPointsViewerModel[]>([]);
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
            setDataPointsViewerModels([]);
            return;
        }

        const normalizedDefaultName = normalizeTreeIdentifier(defaultTree.description);
        const remainingTreeNames = (defaultTreeResponse.allTreeNames ?? []).filter(
            (tree) => !normalizedDefaultName || normalizeTreeIdentifier(tree.description) !== normalizedDefaultName
        );

        setDataPointsViewerModels([
            {
                id: "__default__",
                // title: defaultTree.description || "Default Tree",
                treeName: defaultTree.description || "default",
                treeId: null,
                tree: defaultTree,
                isOpen: true,
                loading: false,
                error: null
            },
            ...remainingTreeNames.map((treeDescriptor) => ({
                id: `tree:${treeDescriptor.id}`,
                // title: treeDescriptor.description,
                treeName: treeDescriptor.description,
                treeId: treeDescriptor.id,
                tree: null,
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

    const handleTreeSummaryClick = async (item: DataPointsViewerModel) => {
        if (item.loading) {
            return;
        }

        if (item.tree !== null) {
            setDataPointsViewerModels((currentItems) =>
                currentItems.map((current) =>
                    current.id === item.id
                        ? { ...current, isOpen: !current.isOpen }
                        : current
                )
            );
            return;
        }

        setDataPointsViewerModels((currentItems) =>
            currentItems.map((current) =>
                current.id === item.id
                    ? { ...current, isOpen: true, loading: true, error: null }
                    : current
            )
        );

        try {
            const response = await dataPointsService.getTree(
                entityType,
                entity,
                item.treeId ?? item.treeName
            );
            if (!response.responseData) {
                const errorMessage = response.validationErrors.join(", ") || "No data point tree available.";
                setDataPointsViewerModels((currentItems) =>
                    currentItems.map((current) =>
                        current.id === item.id
                            ? { ...current, loading: false, error: errorMessage }
                            : current
                    )
                );
                return;
            }

            const loadedTree = response.responseData;
            setDataPointsViewerModels((currentItems) =>
                currentItems.map((current) =>
                    current.id === item.id
                        ? {
                            ...current,
                            title: loadedTree.description, // || current.title,
                            tree: loadedTree,
                            isOpen: true,
                            loading: false,
                            error: null
                        }
                        : current
                )
            );
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to load data point tree";
            setDataPointsViewerModels((currentItems) =>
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
            {dataPointsViewerModels.map((dataPointsViewerModel) => {
                const roots = dataPointsViewerModel.tree
                    ? Object.entries(dataPointsViewerModel.tree.tree).filter(
                        ([, node]) => !node.dataPointNode.parentId || !(node.dataPointNode.parentId in dataPointsViewerModel.tree!.tree)
                    ).sort(([, left], [, right]) => {
                        const leftOrder = left.dataPointNode.order;
                        const rightOrder = right.dataPointNode.order;
                        if (leftOrder === null) {
                            return rightOrder === null ? 0 : 1;
                        }
                        if (rightOrder === null) {
                            return -1;
                        }
                        return leftOrder - rightOrder;
                    })
                    : [];

                return (
                    <details key={dataPointsViewerModel.id} open={dataPointsViewerModel.isOpen}>
                        <summary
                            className="data-points-viewer__tree-toggle"
                            onClick={(event) => {
                                event.preventDefault();
                                void handleTreeSummaryClick(dataPointsViewerModel);
                            }}
                        >
                            <span className="data-points-viewer__tree-summary" role="heading" aria-level={2}>
                                {dataPointsViewerModel.tree?.description || dataPointsViewerModel.treeName || "Data Point Tree"}
                            </span>
                        </summary>
                        {dataPointsViewerModel.isOpen && (
                            <section>
                                {dataPointsViewerModel.loading && (
                                    <div style={{ padding: "8px 0", color: "#666" }}>Loading tree...</div>
                                )}
                                {dataPointsViewerModel.error && (
                                    <div style={{ padding: "8px 0", color: "#ef4444" }}>Error: {dataPointsViewerModel.error}</div>
                                )}
                                {dataPointsViewerModel.tree && (
                                    <ul>
                                        {roots.map(([key, node]) => (
                                            <DataPointTreeBranch
                                                key={`${dataPointsViewerModel.id}-${key}`}
                                                nodeId={node.dataPointNode.id}
                                                tree={dataPointsViewerModel.tree!.tree}
                                                onOpenVisual={(dataPointName, visual) => setSelectedVisual({ dataPointName, visual })}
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