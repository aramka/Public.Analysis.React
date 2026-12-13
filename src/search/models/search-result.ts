import { EntityType } from "../../models/entity-type";

export interface SearchResult {
  entityType: EntityType;
  entity: string;
  label: string;
}

export type SearchService = (query: string, searchType?: string, limit?: number) => Promise<SearchResult[]>;
