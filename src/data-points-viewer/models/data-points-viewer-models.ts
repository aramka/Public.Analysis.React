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
  children?: Record<string, DataPointChild> | DataPointChild[] | null;
  name: string;
}

export interface DataPointTree {
  description: string;
  tree: Record<string, { factNode: DataPoint; visuals: DataPointVisual[] }>;
}

export interface ApiGetDefaultTreeResponse {
  defaultTree: DataPointTree | null;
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
