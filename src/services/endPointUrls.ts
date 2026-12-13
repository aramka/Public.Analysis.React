import { EntityType } from "../models/entity-type";

export const endpointUrls = {
  publicAnalysisBaseUrl: import.meta.env.VITE_PUBLIC_ANALYSIS_BASE_URL,
  visuals(visualType:string, dataSetName:string, datapointName:string, entity:string) {
    return `${this.publicAnalysisBaseUrl}/visuals/${visualType}/${dataSetName}/${datapointName}/${entity}`;
  },
  fetchTickerConceptMetas(ticker: string) {
    return `${this.publicAnalysisBaseUrl}/concept-metas/${ticker}`;
  },
  search(query: string, entityType: EntityType, limit = 5) {
    const searchParams = new URLSearchParams({ prefix: query, limit: String(limit) });
    return `${this.publicAnalysisBaseUrl}/${entityType}/search?${searchParams.toString()}`;
  },
  getDefaultTree(entityType: EntityType, entity: string) {
    return `${this.publicAnalysisBaseUrl}/${entityType}/${encodeURIComponent(entity)}/default/tree`;
  },
  getTree(entityType: EntityType, entity: string, treeId: string) {
    return `${this.publicAnalysisBaseUrl}/${entityType}/${encodeURIComponent(entity)}/tree/${encodeURIComponent(treeId)}`;
  }
};