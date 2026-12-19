import type { EventName } from "./data";

export const EVENT_SETTINGS = {
  "Meet & Greet": "meetGreet",
  "2-Shot": "twoShot",
  "Video Call": "videoCall",
  Konser: "concert",
} as const satisfies Record<EventName, string>;

export type EventRule = { active?: boolean | null; opensOn?: string | null };
export type EventStatus = { open: boolean; reason: string };
export type Availability = Record<EventName, EventStatus>;

export function eventStatus(rule?: EventRule | null, now = Date.now()): EventStatus {
  if (rule?.active === false) return { open: false, reason: "Order nonaktif" };
  if (rule?.opensOn) {
    const date = rule.opensOn.slice(0, 10);
    const opensAt = Date.parse(`${date}T00:00:00+07:00`);
    if (!Number.isFinite(opensAt)) return { open: false, reason: "Jadwal belum tersedia" };
    if (now < opensAt) {
      const label = new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" }).format(opensAt);
      return { open: false, reason: `Buka ${label}` };
    }
  }
  return { open: true, reason: "" };
}
