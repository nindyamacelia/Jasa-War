import config from "@payload-config";
import { APIError, getPayload } from "payload";
import { parseOrder, type PublicOrder } from "@/jokimpul/order";
import { readAvailability } from "@/lib/order-availability";
import { notifyAdminNewOrder } from "@/lib/notify-admin";

const respond = (data: unknown, status = 200) => Response.json(data, {
  status, headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
});

export async function GET() {
  try {
    return respond({ availability: await readAvailability(await getPayload({ config })) });
  } catch {
    return respond({ error: "Jadwal order belum bisa dimuat." }, 503);
  }
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    const body = await request.text();
    if (body.length > 30_000) return respond({ error: "Ukuran pesanan terlalu besar." }, 413);
    input = JSON.parse(body);
  } catch { return respond({ error: "Format permintaan tidak valid." }, 400); }
  if (input && typeof input === "object" && "lookup" in input) {
    const code = typeof input.lookup === "string" ? input.lookup.trim().toUpperCase() : "";
    if (!/^JP-[A-F0-9]{32}$/.test(code)) return respond({ error: "Kode pesanan tidak ditemukan." }, 404);
    try {
      const payload = await getPayload({ config });
      const { docs } = await payload.find({
        collection: "pesanan", overrideAccess: false, depth: 0, limit: 1, context: { trackingCode: code },
        where: { code: { equals: code } },
        select: { code: true, event: true, eventDate: true, backupDate: true, ticket: true,
          backupTicket: true, selections: true, backupSelections: true, quantity: true, fee: true,
          status: true, createdAt: true, verifiedAt: true, missedAt: true, securedAt: true, paymentAt: true, doneAt: true },
      });
      const doc = docs[0];
      if (!doc) return respond({ error: "Kode pesanan tidak ditemukan." }, 404);
      const order: PublicOrder = {
        code, event: doc.event, eventDate: doc.eventDate, backupDate: doc.backupDate,
        ticket: doc.ticket, backupTicket: doc.backupTicket, selections: doc.selections,
        backupSelections: doc.backupSelections, quantity: doc.quantity, fee: doc.fee,
        status: doc.status, createdAt: doc.createdAt, verifiedAt: doc.verifiedAt,
        missedAt: doc.missedAt, securedAt: doc.securedAt, paymentAt: doc.paymentAt, doneAt: doc.doneAt,
      };
      return respond({ order });
    } catch { return respond({ error: "Status belum bisa dimuat. Coba lagi." }, 503); }
  }
  let data: ReturnType<typeof parseOrder>;
  try { data = parseOrder(input); }
  catch (error) { return respond({ error: error instanceof Error ? error.message : "Data pesanan tidak valid." }, 400); }
  try {
    const payload = await getPayload({ config });
    const { code } = await payload.create({
      collection: "pesanan", data, context: { orderIntake: true },
      overrideAccess: false, depth: 0, select: { code: true },
    });

    // Kirim notifikasi ke WA / Email admin (tidak menghalangi response jika gagal)
    await notifyAdminNewOrder({
      code: code ?? "",
      event: data.event,
      eventDate: data.eventDate,
      fee: data.fee,
      customerName: data.customer.name,
      customerPhone: data.customer.phone,
      accountType: data.customer.accountType,
    });

    return respond({ code }, 201);
  } catch (error) {
    console.error("DETAIL ERROR ORDER:", error);
    if (error instanceof APIError && error.status === 409) return respond({ error: error.message }, 409);
    return respond({
      error: error instanceof Error ? error.message : "Pesanan belum bisa disimpan. Coba lagi."
    }, 503);
  }
}