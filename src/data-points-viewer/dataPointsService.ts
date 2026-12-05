import { EntityType } from "../models/entity-type";
import { endpointUrls } from "../services/endPointUrls";
import { ServiceResponse } from "../services/models/service-response";
import {
  ApiDataPointTreeResult,
  ApiGetDefaultTreeResponse,
  DataPointVisual
} from "./models/data-points-viewer-models";

export const dataPointsService = {
  async fetchDefaultTree(
    entityType: EntityType,
    entity: string
  ): Promise<ServiceResponse<ApiGetDefaultTreeResponse>> {
    const response = await fetch(endpointUrls.getDefaultTree(entityType, entity));
    if (!response.ok) {
      throw new Error("Failed to fetch default data point tree");
    }

    const serviceResponse = await response.json() as ServiceResponse<ApiGetDefaultTreeResponse>;
    return serviceResponse;
  },

  // TODO: Replace mock stub once the GetTree endpoint is implemented in DataPointsController.
  async getTree(
    entityType: EntityType,
    entity: string,
    treeName: string
  ): Promise<ServiceResponse<ApiDataPointTreeResult>> {
    const rootSummaryId = `${treeName}_MockRootSummary`;
    const childPrimaryId = `${treeName}_MockChildPrimary`;
    const childSecondaryId = `${treeName}_MockChildSecondary`;
    const rootTotalId = `${treeName}_MockRootTotal`;

    const mockTree: ApiDataPointTreeResult = {
      description: treeName,
      tree: {
        [rootSummaryId]: {
          factNode: {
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
          factNode: {
            id: childPrimaryId,
            name: childPrimaryId,
            label: `${treeName} Primary Component`,
            parentId: rootSummaryId,
            children: []
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [childSecondaryId]: {
          factNode: {
            id: childSecondaryId,
            name: childSecondaryId,
            label: `${treeName} Secondary Component`,
            parentId: rootSummaryId,
            children: []
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [rootTotalId]: {
          factNode: {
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
