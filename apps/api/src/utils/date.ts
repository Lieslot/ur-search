export function parseJapaneseDateTime(value: string | null | undefined): Date | null {
  if (!value) return null;
  const match = value.match(/^(\d{4})年(\d{2})月(\d{2})日\s+(\d{2}):(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, year, month, day, hour, minute, second] = match;
  return new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}+09:00`);
}

export function calculateBuildingAgeYears(builtDate: Date, now = new Date()): number {
  let age = now.getFullYear() - builtDate.getFullYear();
  const anniversary = new Date(now.getFullYear(), builtDate.getMonth(), builtDate.getDate());
  if (now < anniversary) age -= 1;
  return age;
}
