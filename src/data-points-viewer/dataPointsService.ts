import { EntityType } from "../models/entity-type";
import { endpointUrls } from "../services/endPointUrls";
import { ServiceResponse } from "../services/models/service-response";
import {
  DataPointTree,
  ApiGetDefaultTreeResponse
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

    return await response.json() as ServiceResponse<ApiGetDefaultTreeResponse>;
  },

  async getTree(
    entityType: EntityType,
    entity: string,
    treeId: string
  ): Promise<ServiceResponse<DataPointTree>> {
    const response = await fetch(endpointUrls.getTree(entityType, entity, treeId));
    if (!response.ok) {
      throw new Error("Failed to fetch data point tree");
    }

    return await response.json() as ServiceResponse<DataPointTree>;
  }
};
