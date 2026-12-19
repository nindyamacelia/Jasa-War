import { randomBytes } from "node:crypto";
import { APIError, type CollectionConfig, type Field } from "payload";
import { EVENT_NAMES } from "../jokimpul/data";
import { customerLabels, parseOrder, STATUS, statusDates } from "../jokimpul/order";
import { cmsAdminOnly } from "../lib/cms-access";
import { readEventStatus } from "../lib/order-availability";
import { encryptAccountPassword } from "../lib/order-account-password";

const serverFields = { create: () => false, update: () => false };
const selectionFields: Field[] = [
  { name: "date", label: "Tanggal event (YYYY-MM-DD)", type: "text" },
  { name: "member", label: "Member", type: "text", required: true },
  { name: "session", label: "Sesi", type: "text", required: true },
  { name: "quantity", label: "Jumlah tiket", type: "number", required: true },
];
const readOnly = { readOnly: true };

export const Orders = {
  slug: "pesanan",
  labels: { singular: "Pesanan jasa", plural: "Pesanan jasa" },
  admin: {
    useAsTitle: "code",
    defaultColumns: ["code", "event", "eventDate", "status", "fee", "createdAt"],
    description: "Simpan setiap tahap untuk mencatat waktu otomatis. Pembayaran hanya setelah tiket didapat.",
  },
  access: {
    create: ({ req }) => req.context?.orderIntake === true,
    read: ({ req }) => cmsAdminOnly({ req }) || (
      typeof req.context?.trackingCode === "string" ? { code: { equals: req.context.trackingCode } } : false
    ),
    update: cmsAdminOnly,
    delete: () => false,
  },
  fields: [
    {
      name: "printOrder",
      type: "ui",
      admin: {
        position: "sidebar",
        components: {
          Field: "./components/admin/PrintOrderButton#PrintOrderButton",
        },
      },
    },
    { name: "code", type: "text", label: "Kode pesanan", unique: true, access: serverFields, admin: readOnly },
    { name: "status", type: "select", label: "Tahap pesanan", options: STATUS.map(([value, label]) => ({ value, label })),
      access: { create: () => false }, admin: { position: "sidebar" } },
    ...statusDates.slice(1).map((name, index): Field => ({
      name, label: `Waktu: ${STATUS[index + 1][1]}`, type: "date", access: serverFields,
      admin: { ...readOnly, position: "sidebar", date: { pickerAppearance: "dayAndTime" } },
    })),
    { name: "fee", type: "number", label: "Total jasa (Rp)", access: serverFields, admin: { ...readOnly, description: "Kosong berarti tarif perlu dikonfirmasi." } },
    { name: "event", type: "select", label: "Event", options: [...EVENT_NAMES], required: true, admin: readOnly },
    { name: "eventDate", type: "text", label: "Tanggal event (blok pertama / pesanan lama)", required: true, admin: readOnly },
    { name: "ticket", type: "text", label: "Kategori tiket konser", admin: readOnly },
    { name: "quantity", type: "number", label: "Jumlah tiket konser", admin: readOnly },
    { name: "selections", type: "array", label: "Pilihan member dan sesi", fields: selectionFields, admin: readOnly },
    { name: "backupDate", type: "text", label: "Tanggal cadangan (blok pertama / pesanan lama)", admin: readOnly },
    { name: "backupTicket", type: "text", label: "Kategori tiket cadangan", admin: readOnly },
    { name: "backupSelections", type: "array", label: "Member dan sesi cadangan", fields: selectionFields, admin: readOnly },
    { name: "notes", type: "textarea", label: "Catatan customer", admin: readOnly, access: { read: cmsAdminOnly } },
    { name: "customer", type: "group", label: "Data diri customer", access: { read: cmsAdminOnly }, admin: readOnly,
      fields: Object.entries(customerLabels).map(([name, label]): Field => name === "accountPassword" ? ({
        name, label, type: "text", access: {
          create: ({ req }) => req.context?.orderIntake === true,
          read: cmsAdminOnly,
          update: () => false,
        },
        admin: {
          ...readOnly,
          components: { Field: "./components/admin/RevealAccountPassword#RevealAccountPassword" },
        },
      }) : ({ name, label, type: "text" })) },
  ],
  hooks: {
    beforeChange: [
      async ({ operation, data, originalDoc, req }) => {
        if (operation === "create") {
          const order = parseOrder(data);
          const status = await readEventStatus(req, order.event);
          if (!status.open) throw new APIError(`Pesanan ${order.event} belum dibuka. ${status.reason}.`, 409);
          return {
            ...order,
            customer: {
              ...order.customer,
              ...(order.customer.accountPassword
                ? { accountPassword: encryptAccountPassword(order.customer.accountPassword) }
                : {}),
            },
            code: `JP-${randomBytes(16).toString("hex").toUpperCase()}`,
            status: "received",
          };
        }
        const current = STATUS.findIndex(([value]) => value === originalDoc?.status);
        const next = STATUS.findIndex(([value]) => value === (data.status ?? originalDoc?.status));
        const currentStatus = originalDoc?.status;
        const nextStatus = data.status ?? currentStatus;
        const isSecuredFromVerified = currentStatus === "verified" && nextStatus === "secured";
        const isMissedFromVerified = currentStatus === "verified" && nextStatus === "missed";

        if (!isSecuredFromVerified && !isMissedFromVerified && next !== current && next !== current + 1) {
          throw new APIError("Perbarui dan simpan satu tahap berikutnya secara berurutan.", 400);
        }
        const immutableKeys = [
          "code", "event", "eventDate", "ticket", "quantity", "selections", "backupDate",
          "backupTicket", "backupSelections", "notes", "customer", "fee", ...statusDates.slice(1),
        ];
        const update: Record<string, unknown> = {
          ...Object.fromEntries(immutableKeys.map((key) => [key, originalDoc?.[key]])),
          status: STATUS[next][0],
        };
        if (next > current && next > 0) update[statusDates[next]] = new Date().toISOString();
        return update;
      },
    ],
  },
} satisfies CollectionConfig;