import { EntityType } from "../../models/entity-type";

export enum DataPointVisual {
  TimeSeries = "time-series"
}

export interface DataPointChild {
  id: string;
  label: string;
  order: number;
}

export interface ApiDataPoint {
  id: string;
  label: string;
  parentId?: string | null;
  children?: Record<string, DataPointChild> | DataPointChild[] | null;
  name: string;
}

export interface ApiDataPointTreeResult {
  description: string;
  tree: Record<string, { factNode: ApiDataPoint; visuals: DataPointVisual[] }>;
}

export interface ApiGetDefaultTreeResponse {
  defaultTree: ApiDataPointTreeResult | null;
  allTreeNames: string[];
}

export interface DataPointsViewerProps {
  entity?: string;
  dataPointSet?: string | null;
  entityType?: EntityType;
  onViewsChanged?: () => void;
}

export interface SelectedDataPointVisual {
  dataPointName: string;
  visual: DataPointVisual;
}
