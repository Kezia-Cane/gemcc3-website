/**
 * In-memory demo measurement (conversion.md). Nothing is stored or sent.
 * Only the event type, intent, page and sample ID are accepted; personal
 * fields, search strings and free text are never recorded.
 */
export type DemoEvent =
  | "search_applied"
  | "property_opened"
  | "save_toggled"
  | "inquiry_started"
  | "inquiry_reviewed"
  | "demo_finished"
  | "no_results";

export interface DemoRecord {
  event: DemoEvent;
  intent?: "buy" | "rent" | "owner" | "all";
  page?: string;
  sampleId?: string;
}

const records: DemoRecord[] = [];
const sampleIdPattern = /^DEMO-\d{2}$/;

export function track(event: DemoEvent, detail: Omit<DemoRecord, "event"> = {}) {
  const rec: DemoRecord = { event };
  if (detail.intent) rec.intent = detail.intent;
  if (detail.page) rec.page = detail.page.split("?")[0];
  if (detail.sampleId && sampleIdPattern.test(detail.sampleId)) rec.sampleId = detail.sampleId;
  records.push(rec);
}

export function demoCounts() {
  const counts: Partial<Record<DemoEvent, number>> = {};
  for (const r of records) counts[r.event] = (counts[r.event] ?? 0) + 1;
  return counts;
}

export function demoRecords(): readonly DemoRecord[] {
  return records.map((r) => ({ ...r }));
}

export function resetDemoCounts() {
  records.length = 0;
}
