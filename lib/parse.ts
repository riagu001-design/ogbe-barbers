import { DAY_NAMES, type Hours } from "./staff-types";

export function parseHours(input: any): Hours | null {
  const time = (t: unknown) => typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  if (!Array.isArray(input?.week) || input.week.length !== DAY_NAMES.length || !Array.isArray(input.off)) return null;
  if (!input.week.every((d: any) => time(d?.start) && time(d?.end) && (!d.on || d.start < d.end))) return null;
  return {
    week: input.week.map((d: any) => ({ on: Boolean(d.on), start: d.start, end: d.end })),
    off: [...new Set<string>(input.off.filter((d: unknown) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-100)
  };
}
