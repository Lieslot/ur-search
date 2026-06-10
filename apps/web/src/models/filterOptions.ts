import type { SortKey } from './search';

export type FilterOptions = {
  floorPlans: Array<{ label: string; value: string }>;
  buildingAges: Array<{ label: string; value: number }>;
  totalMonthlyCostSteps: {
    min: number;
    max: number;
    step: number;
  };
  areaSteps: {
    min: number;
    max: number;
    step: number;
  };
  sorts: Array<{ label: string; value: SortKey }>;
};
