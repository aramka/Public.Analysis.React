import { SearchResult, SearchService } from "../models/search-result";
import { EntityType } from "../../models/entity-type";
import { endpointUrls } from "../../services/endPointUrls";
import { ServiceResponse } from "../../services/models/service-response";

interface TickerSearchItem {
  cik_str: number;
  ticker: string | null;
  title: string | null;
}

type SearchMapper = (responseData: TickerSearchItem[]) => SearchResult[];

const mappers: Record<EntityType, SearchMapper> = {
  [EntityType.Ticker]: (responseData) =>
    responseData.map(({ cik_str, ticker, title }): SearchResult => {
      if (ticker === null) {
        throw new Error("Search response contains a ticker without a ticker symbol");
      }
      if (title === null) {
        throw new Error("Search response contains a ticker without a title");
      }

      return {
        entityType: EntityType.Ticker,
        entity: ticker,
        label: `${title} ${cik_str}`,
      };
    }),
};

export const searchService: SearchService = async (query, _searchType, limit = 5) => {
  const prefix = query.trim().toLocaleUpperCase();
  const entityType = EntityType.Ticker;
  const response = await fetch(endpointUrls.search(prefix, entityType, limit));
  if (!response.ok) {
    throw new Error(`Search request failed: ${response.status} ${response.statusText}`);
  }

  const serviceResponse: ServiceResponse<TickerSearchItem[]> = await response.json();
  if (serviceResponse.responseData === null) {
    const reason = serviceResponse.validationErrors.join("; ");
    throw new Error(reason || "Search response did not contain data");
  }

  return mappers[entityType](serviceResponse.responseData);
};
