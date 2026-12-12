import { SearchResult, SearchService } from "../models/search-result";
import { EntityType } from "../../models/entity-type";
import { endpointUrls } from "../../services/endPointUrls";

export const searchService: SearchService = async (query) => {
  const prefix = query.trim().toLocaleUpperCase();
  const response = await fetch(endpointUrls.search(prefix, EntityType.Ticker));
  if (!response.ok) {
    throw new Error(`Search request failed: ${response.status} ${response.statusText}`);
  }

  const serviceResponse: {
    responseData: { ticker: string | null }[];
  } = await response.json();

  return serviceResponse.responseData.map(({ ticker }): SearchResult => {
    if (ticker === null) {
      throw new Error("Search response contains a ticker without a ticker symbol");
    }

    return {
      entityType: EntityType.Ticker,
      entity: ticker,
      label: ticker,
    };
  });
};
