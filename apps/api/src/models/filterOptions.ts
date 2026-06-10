export const FLOOR_PLAN_OPTIONS = [
  '1R',
  '1K',
  '1DK',
  '1LDK',
  '2K',
  '2DK',
  '2LDK',
  '3K',
  '3DK',
  '3LDK',
  '4K',
  '4DK',
  '4LDK',
  '5K+',
] as const;

export const BUILDING_AGE_OPTIONS = [5, 10, 15, 20, 25, 30] as const;

export const SORT_OPTIONS = [
  { label: '신규순', value: 'newest' },
  { label: '월 비용 낮은순', value: 'cost_asc' },
  { label: '월 비용 높은순', value: 'cost_desc' },
  { label: '건축연도 최신순', value: 'built_year_desc' },
] as const;
