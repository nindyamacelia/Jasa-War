import type { Payload, PayloadRequest } from "payload";
import { EVENT_NAMES, type EventName } from "../jokimpul/data";
import { EVENT_SETTINGS, eventStatus, type Availability } from "../jokimpul/availability";

async function loadSchedule(payload: Payload, req?: PayloadRequest) {
  return payload.findGlobal({
    slug: "order-availability",
    depth: 0,
    overrideAccess: false,
    req,
    context: { readOrderAvailability: true },
  });
}

export async function readAvailability(payload: Payload) {
  const schedule = await loadSchedule(payload);
  const now = Date.now();
  return Object.fromEntries(EVENT_NAMES.map((event) =>
    [event, eventStatus(schedule[EVENT_SETTINGS[event]], now)])) as Availability;
}

export async function readEventStatus(req: PayloadRequest, event: EventName) {
  const schedule = await loadSchedule(req.payload, req);
  return eventStatus(schedule[EVENT_SETTINGS[event]]);
}
