import { z } from 'zod';
import type { Context } from 'hono';
import { MapSearchService } from '../services/mapSearchService.js';
import { badRequest, serverError } from '../utils/http.js';

const querySchema = z.object({
  north: z.coerce.number(),
  south: z.coerce.number(),
  east: z.coerce.number(),
  west: z.coerce.number(),
  minTotalMonthlyCost: z.coerce.number().optional(),
  maxTotalMonthlyCost: z.coerce.number().optional(),
  minArea: z.coerce.number().optional(),
  maxArea: z.coerce.number().optional(),
  floorPlans: z
    .string()
    .optional()
    .transform((value) => (value ? value.split(',').filter(Boolean) : [])),
  maxBuildingAge: z.coerce.number().optional(),
  selectedBuildingId: z.coerce.number().optional(),
  sort: z.enum(['newest', 'cost_asc', 'cost_desc', 'built_year_desc']).default('newest'),
});

export class MapSearchController {
  constructor(private readonly mapSearchService = new MapSearchService()) {}

  search = async (c: Context) => {
    const parsed = querySchema.safeParse(c.req.query());
    if (!parsed.success) {
      return badRequest(c, '검색 조건이 올바르지 않습니다.');
    }

    try {
      return c.json(await this.mapSearchService.search(parsed.data));
    } catch (error) {
      console.error(error);
      return serverError(c);
    }
  };
}
