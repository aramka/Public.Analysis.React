import { EntityType } from "../models/entity-type";
import { endpointUrls } from "../services/endPointUrls";
import { ServiceResponse } from "../services/models/service-response";
import {
  DataPointTree,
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
  ): Promise<ServiceResponse<DataPointTree>> {
    const rootSummaryId = `${treeName}_MockRootSummary`;
    const childPrimaryId = `${treeName}_MockChildPrimary`;
    const childSecondaryId = `${treeName}_MockChildSecondary`;
    const rootTotalId = `${treeName}_MockRootTotal`;

    const mockTree: DataPointTree = {
      description: treeName,
      tree: {
        [rootSummaryId]: {
          factNode: {
            id: rootSummaryId,
            label: `${treeName} Summary (${entityType}: ${entity})`,
            description: `${treeName} Summary`,
            parentId: null,
            children: {
              [childPrimaryId]: { order: 1 },
              [childSecondaryId]: { order: 2 }
            }
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [childPrimaryId]: {
          factNode: {
            id: childPrimaryId,
            label: `${treeName} Primary Component`,
            description: `${treeName} Primary Component`,
            parentId: rootSummaryId,
            children: {}
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [childSecondaryId]: {
          factNode: {
            id: childSecondaryId,
            label: `${treeName} Secondary Component`,
            description: `${treeName} Secondary Component`,
            parentId: rootSummaryId,
            children: {}
          },
          visuals: [DataPointVisual.TimeSeries]
        },
        [rootTotalId]: {
          factNode: {
            id: rootTotalId,
            label: `${treeName} Total (${entity})`,
            description: `${treeName} Total`,
            parentId: null,
            children: {}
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
