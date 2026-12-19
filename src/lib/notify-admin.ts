type NotifyPayload = {
  code: string;
  event: string;
  eventDate: string;
  fee?: number | null;
  customerName?: string;
  customerPhone?: string;
  accountType?: string;
};

export async function notifyAdminNewOrder(order: NotifyPayload) {
  const feeText = order.fee
    ? `Rp ${new Intl.NumberFormat("id-ID").format(order.fee)}`
    : "Perlu konfirmasi";

  const message = [
    `🔔 *PESANAN JOKI BARU — JOKImPUL*`,
    `Kode: ${order.code}`,
    `Event: ${order.event}`,
    `Tanggal: ${order.eventDate}`,
    `Nama: ${order.customerName ?? "-"}`,
    `WA: ${order.customerPhone ?? "-"}`,
    order.accountType ? `Akun: ${order.accountType}` : null,
    `Total jasa: ${feeText}`,
  ]
    .filter(Boolean)
    .join("\n");

  // 1. Kirim ke WhatsApp via Fonnte (jika token diisi di .env)
  if (process.env.FONNTE_TOKEN && process.env.ADMIN_WA) {
    try {
      await fetch("https://api.fonnte.com/send", {
        method: "POST",
        headers: {
          Authorization: process.env.FONNTE_TOKEN,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          target: process.env.ADMIN_WA,
          message,
        }),
      });
    } catch (err) {
      console.error("Gagal kirim notif WA:", err);
    }
  }

  // 2. Kirim ke Email via Resend (jika API key diisi di .env)
  if (process.env.RESEND_API_KEY && process.env.ADMIN_EMAIL) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "JOKImPUL <onboarding@resend.dev>",
          to: [process.env.ADMIN_EMAIL],
          subject: `[Pesanan Baru] ${order.code} - ${order.event}`,
          text: message,
        }),
      });
    } catch (err) {
      console.error("Gagal kirim notif Email:", err);
    }
  }
}