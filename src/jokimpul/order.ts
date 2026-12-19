import { CONCERT_RATE_GROUPS, CONCERT_TICKETS, EVENT_NAMES, MEMBERS, SESSION_OPTIONS, type EventName } from "./data";
import { GENERAL_RATES, RATES, tierLimit, usesAccountPricing } from "./rates";

export type TicketSelection = { member: string; session: string; quantity: number; date?: string | null };
export const STATUS = [
  ["received", "Pesanan diterima", "Menunggu pesanan diterima"],
  ["verified", "Data diverifikasi", "Menunggu verifikasi data"],
  ["missed", "Tiket Missed", "Tiket tidak berhasil didapat"],
  ["secured", "Tiket berhasil didapat", "Menunggu sesi war dibuka"],
  ["payment", "Pembayaran", "Tagihan dikirim setelah tiket didapat"],
  ["done", "Pesanan selesai", "Menunggu"],
] as const;
export type Status = (typeof STATUS)[number][0];
export const accountTypes = ["OFC", "General"];
export const shirtSizes = ["XS", "S", "M", "L", "XL", "XXL"];
export const genders = ["Laki-laki", "Perempuan"];
export const paymentOptions = [
  "Gopay", "VA BCA", "VA BRI", "VA Mandiri", "VA BNI", "Kartu Debit/Kredit",
  "QRIS (Dari Platform Loket.com)", "Titip Bayar (Transfer ke Admin)",
];
export const customerLabels = {
  name: "Nama", phone: "Nomor WhatsApp", email: "Email / Email Loket",
  xUsername: "Username X", accountEmail: "Email akun JKT48", accountType: "Jenis akun",
  accountPassword: "Password Akun JKT48",
  ofcEmail: "Email OFC", shirtSize: "Ukuran baju", nik: "NIK sesuai KTP",
  birthDate: "Tanggal lahir", gender: "Jenis kelamin", paymentOption: "Opsi pembayaran tiket konser",
};
export const IDR = (amount: number) => `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
export const maxTickets = (event: EventName) =>
  event === "2-Shot" ? 1 : event === "Meet & Greet" ? 20 : event === "Video Call" ? 5 : 99;
export function memberPrices(event: Exclude<EventName, "Konser">, member: string, quantity: number, account: string) {
  if (usesAccountPricing(event)) {
    if (account === "General") return [GENERAL_RATES[event]];
    if (account !== "OFC") return [];
  }
  return [...new Set(RATES[event].filter(([name]) => name === member)
    .map(([, , single, multiple]) => event === "2-Shot"
      ? single * quantity : quantity > tierLimit(event, member) ? multiple ?? single : single))];
}
export function concertFee(ticket: string, quantity: number) {
  const group = CONCERT_RATE_GROUPS.find(({ tickets }) => tickets.includes(ticket));
  return group ? group.price * quantity : null;
}
export function feeFor(event: Exclude<EventName, "Konser">, rows: TicketSelection[], account: string) {
  const selected = rows.filter((row) => row.member);
  if (!selected.length) return null;
  const prices = selected.map((row) => memberPrices(event, row.member, row.quantity, account));
  return prices.every((price) => price.length === 1)
    ? prices.reduce((sum, [price]) => sum + price, 0)
    : null;
}
export function formatDate(value?: string | null) {
  return value ? new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long", timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`)) : "Belum dipilih";
}
export const formatStamp = (stamp: string) => new Intl.DateTimeFormat("id-ID", {
  day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  timeZone: "Asia/Jakarta",
}).format(new Date(stamp)) + " WIB";

export type PublicOrder = {
  code: string; event: EventName; eventDate?: string | null; backupDate?: string | null;
  ticket?: string | null; backupTicket?: string | null; quantity?: number | null;
  selections?: TicketSelection[] | null; backupSelections?: TicketSelection[] | null;
  fee?: number | null; status?: Status | null; createdAt: string;
  verifiedAt?: string | null; missedAt?: string | null; securedAt?: string | null;
  paymentAt?: string | null; doneAt?: string | null;
};
export const statusDates = ["createdAt", "verifiedAt", "missedAt", "securedAt", "paymentAt", "doneAt"] as const;

const object = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export function parseOrder(input: unknown) {
  const data = object(input);
  const event = EVENT_NAMES.find((name) => name === data.event);
  if (!event) throw new Error("Jenis event tidak valid.");
  const isConcert = event === "Konser";
  const parseRows = (input: unknown, required: boolean) => {
    if (isConcert) return [];
    if (!Array.isArray(input) || input.length > 30) throw new Error("Maksimal 30 pilihan untuk satu pesanan.");
    const rows = input.map(object);
    if (required && !rows.length) throw new Error("Pilih minimal satu member dan sesi.");
    const pairs = new Set<string>();
    return rows.map((row): TicketSelection => {
      const member = text(row.member), session = text(row.session), date = text(row.date);
      const quantity = typeof row.quantity === "number" ? row.quantity : 0;
      if (!MEMBERS[event].includes(member) || !validDate(date)
        || !SESSION_OPTIONS.includes(session) || !Number.isInteger(quantity) || quantity < 1 || quantity > maxTickets(event)) {
        throw new Error("Lengkapi tanggal event, member, sesi, dan jumlah tiket di setiap blok.");
      }
      const pair = `${date}:${member}:${session}`;
      if (pairs.has(pair)) throw new Error("Gabungkan pilihan dengan tanggal, member, dan sesi yang sama.");
      pairs.add(pair);
      return { date, member, session, quantity };
    });
  };
  const selections = parseRows(data.selections, true);
  const backupSelections = parseRows(data.backupSelections, false);
  const ticket = isConcert ? text(data.ticket) : "";
  const backupTicket = isConcert ? text(data.backupTicket) : "";
  // Retain the existing order-level dates for concerts and the admin list; non-concert schedules live in the rows.
  const eventDate = isConcert ? text(data.eventDate) : selections[0]?.date ?? "";
  const backupDate = isConcert ? (backupTicket ? text(data.backupDate) : "") : backupSelections[0]?.date ?? "";
  if (!validDate(eventDate) || (isConcert && backupTicket && !validDate(backupDate))) {
    throw new Error("Pilih tanggal event yang valid untuk tiket utama dan cadangan yang dipilih.");
  }
  const quantity = typeof data.quantity === "number" && isConcert ? data.quantity : 1;
  if (isConcert && (!CONCERT_TICKETS.includes(ticket) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99
    || (backupTicket && (!CONCERT_TICKETS.includes(backupTicket) || backupTicket === ticket)))) {
    throw new Error("Periksa kembali kategori dan jumlah tiket konser.");
  }
  const source = object(data.customer);
  const common = {
    name: text(source.name), phone: text(source.phone), email: text(source.email), xUsername: text(source.xUsername),
  };
  if (!common.name || !common.xUsername || !validEmail(common.email) || !/^(08|\+62)\d{6,14}$/.test(common.phone)) {
    throw new Error("Periksa nama, WhatsApp, email, dan username X.");
  }
  const customer: Partial<Record<keyof typeof customerLabels, string>> = isConcert ? {
    ...common, accountType: text(source.accountType), ofcEmail: text(source.ofcEmail),
    shirtSize: ["Cat 1", "Cat 2"].includes(ticket) ? text(source.shirtSize) : "",
    nik: text(source.nik), birthDate: text(source.birthDate), gender: text(source.gender),
    paymentOption: text(source.paymentOption),
  } : {
    ...common,
    accountEmail: text(source.accountEmail),
    accountPassword: typeof source.accountPassword === "string" ? source.accountPassword : "",
    ...(usesAccountPricing(event) ? { accountType: text(source.accountType) } : {}),
  };
  if (usesAccountPricing(event) && !accountTypes.includes(customer.accountType ?? "")) throw new Error("Pilih jenis akun OFC atau General.");
  if (isConcert) {
    const { accountType, ofcEmail, shirtSize, nik, birthDate, gender, paymentOption } = customer;
    if (!accountType || !accountTypes.includes(accountType) || !ofcEmail
      || ((accountType === "OFC" || ofcEmail !== "-") && !validEmail(ofcEmail))
      || (shirtSize && !shirtSizes.includes(shirtSize)) || !nik || !/^\d{16}$/.test(nik)
      || !birthDate || !validDate(birthDate) || !gender || !genders.includes(gender)
      || !paymentOption || !paymentOptions.includes(paymentOption)) throw new Error("Periksa kembali data diri konser.");
  } else {
    if (!validEmail(customer.accountEmail ?? "")) throw new Error("Email akun JKT48 tidak valid.");
    if (!customer.accountPassword?.trim()) throw new Error("Password akun JKT48 wajib diisi.");
  }
  if (Object.entries(customer).some(([key, value]) =>
    value.length > (key === "accountPassword" ? 1024 : 254))) {
    throw new Error("Data diri terlalu panjang.");
  }
  const notes = text(data.notes);
  if (notes.length > 1500) throw new Error("Catatan maksimal 1.500 karakter.");
  const fee = isConcert ? concertFee(ticket, quantity) : feeFor(event, selections, customer.accountType ?? "");
  return { event, eventDate, backupDate, ticket, backupTicket, quantity, selections, backupSelections, notes, customer, fee };
}