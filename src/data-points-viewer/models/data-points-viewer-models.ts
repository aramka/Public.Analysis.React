import { EntityType } from "../../models/entity-type";

export enum DataPointVisual {
  TimeSeries = "time-series"
}

export interface DataPointChild {
  order: number;
}

export interface DataPoint {
  id: string;
  label: string;
  description: string;
  parentId: string | null;
  children: Record<string, DataPointChild> | null;
  order: number | null;
}

export interface DataPointTree {
  description: string;
  tree: Record<string, { dataPointNode: DataPoint; visuals: DataPointVisual[] }>;
}

export interface TreeDescriptor {
  description: string;
  id: string;
}

export interface ApiGetDefaultTreeResponse {
  defaultTree: DataPointTree | null;
  allTreeNames: TreeDescriptor[];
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
