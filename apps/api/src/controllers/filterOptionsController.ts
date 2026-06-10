import type { Context } from 'hono';
import { BUILDING_AGE_OPTIONS, FLOOR_PLAN_OPTIONS, SORT_OPTIONS } from '../models/filterOptions.js';

export class FilterOptionsController {
  getOptions = (c: Context) =>
    c.json({
      floorPlans: FLOOR_PLAN_OPTIONS.map((value) => ({ label: value, value })),
      buildingAges: BUILDING_AGE_OPTIONS.map((value) => ({ label: `${value}년 이하`, value })),
      totalMonthlyCostSteps: {
        min: 0,
        max: 300000,
        step: 10000,
      },
      areaSteps: {
        min: 0,
        max: 120,
        step: 5,
      },
      sorts: SORT_OPTIONS,
    });
}
