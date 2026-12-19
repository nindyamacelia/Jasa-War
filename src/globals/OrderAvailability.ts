import type { Field, GlobalConfig } from "payload";
import { EVENT_NAMES } from "../jokimpul/data";
import { EVENT_SETTINGS } from "../jokimpul/availability";
import { cmsAdminOnly } from "../lib/cms-access";

export const OrderAvailability: GlobalConfig = {
  slug: "order-availability",
  label: "Jadwal Buka Order",
  admin: { description: "Atur penerimaan pesanan untuk setiap event. Jadwal buka berlaku mulai pukul 00.00 WIB." },
  access: {
    read: (args) => cmsAdminOnly(args) || args.req.context?.readOrderAvailability === true,
    update: cmsAdminOnly,
  },
  fields: EVENT_NAMES.map((event): Field => ({
    name: EVENT_SETTINGS[event],
    label: event,
    type: "group",
    fields: [
      { name: "active", label: "Aktif", type: "checkbox", defaultValue: true },
      {
        name: "opensOn",
        label: "Tanggal Buka Order",
        type: "date",
        admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd MMM yyyy" },
          description: "Kosongkan agar order langsung dibuka saat Aktif." },
      },
    ],
  })),
};
