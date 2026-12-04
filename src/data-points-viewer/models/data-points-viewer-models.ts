import { EntityType } from "../../models/entity-type";

export enum DataPointVisual {
  TimeSeries = "time-series"
}

export interface DataPointChild {
  id: string;
  label: string;
  order: number;
}

export interface DataPoint {
  id: string;
  label: string;
  parentId?: string | null;
  children?: DataPointChild[];
  name: string;
}

export interface ApiDataPoint {
  id: string;
  label: string;
  parentId?: string | null;
  children?: Record<string, DataPointChild> | DataPointChild[] | null;
  name: string;
}

export interface DataPointVisualsModel {
  dataPoint: DataPoint;
  visuals: DataPointVisual[];
}

export interface DataPointTreeResult {
  tree: Record<string, DataPointVisualsModel>;
  description: string;
}

export interface DefaultTreeResponse {
  tree: DataPointTreeResult;
  allTreeNames: string[];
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
