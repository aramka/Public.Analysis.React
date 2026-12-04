import { EntityType } from "../models/entity-type";
import { endpointUrls } from "../services/endPointUrls";
import { ServiceResponse } from "../services/models/service-response";
import {
  ApiDataPointTreeResult,
  ApiGetDefaultTreeResponse,
  DataPointTreeResult,
  DataPointVisual,
  DefaultTreeResponse
} from "./models/data-points-viewer-models";

function mapApiTreeResult(treeResult: ApiDataPointTreeResult): DataPointTreeResult {
  const rawTree = treeResult.tree ?? {};
  return {
    description: treeResult.description,
    tree: Object.fromEntries(
      Object.entries(rawTree).map(([key, node]) => {
        const rawChildren = node.factNode.children;
        const childrenList = Array.isArray(rawChildren)
          ? rawChildren
          : Object.values(rawChildren ?? {});

        return [
          key,
          {
            dataPoint: {
              id: node.factNode.id || key,
              label: node.factNode.label,
              parentId: node.factNode.parentId ?? null,
              children: childrenList.map((child) => ({
                id: child.id,
                label: child.label || rawTree[child.id]?.factNode.label || child.id,
                order: child.order
              })),
              name: node.factNode.name
            },
            visuals: node.visuals ?? []
          }
        ];
      })
    )
  };
}

export const dataPointsService = {
  async fetchDefaultTree(
    entityType: EntityType,
    entity: string
  ): Promise<ServiceResponse<DefaultTreeResponse>> {
    const response = await fetch(endpointUrls.getDefaultTree(entityType, entity));
    if (!response.ok) {
      throw new Error("Failed to fetch default data point tree");
    }

    const serviceResponse = await response.json() as ServiceResponse<ApiGetDefaultTreeResponse>;
    return {
      ...serviceResponse,
      responseData: serviceResponse.responseData?.defaultTree
        ? {
            tree: mapApiTreeResult(serviceResponse.responseData.defaultTree),
            allTreeNames: serviceResponse.responseData.allTreeNames ?? []
          }
        : null
    };
  },

  // TODO: Replace mock stub once the GetTree endpoint is implemented in DataPointsController.
  async getTree(
    entityType: EntityType,
    entity: string,
    treeName: string
  ): Promise<ServiceResponse<DataPointTreeResult>> {
    const rootSummaryId = `${treeName}_MockRootSummary`;
    const childPrimaryId = `${treeName}_MockChildPrimary`;
    const childSecondaryId = `${treeName}_MockChildSecondary`;
    const rootTotalId = `${treeName}_MockRootTotal`;

    const mockTree: DataPointTreeResult = {
      description: treeName,
      tree: {
        [rootSummaryId]: {
          dataPoint: {
            id: rootSummaryId,
            name: rootSummaryId,
            label: `${treeName} Summary (${entityType}: ${entity})`,
            parentId: null,
            children: [
              { id: childPrimaryId, label: `${treeName} Primary Component`, order: 1 },
              { id: childSecondaryId, label: `${treeName} Secondary Component`, order: 2 }
            ]
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [childPrimaryId]: {
          dataPoint: {
            id: childPrimaryId,
            name: childPrimaryId,
            label: `${treeName} Primary Component`,
            parentId: rootSummaryId,
            children: []
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [childSecondaryId]: {
          dataPoint: {
            id: childSecondaryId,
            name: childSecondaryId,
            label: `${treeName} Secondary Component`,
            parentId: rootSummaryId,
            children: []
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [rootTotalId]: {
          dataPoint: {
            id: rootTotalId,
            name: rootTotalId,
            label: `${treeName} Total (${entity})`,
            parentId: null,
            children: []
          },
          visuals: [DataPointVisual.TimeSeries]
        }
      }
    };

    return Promise.resolve({
      responseData: mockTree,
      validationErrors: []
    });
  }
};
