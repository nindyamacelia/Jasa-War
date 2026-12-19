import type { EventName } from "./data";

export type Rate = readonly [member: string, tier: string, single: number, multiple?: number];

export type VcOfcRate = {
  single: number; // Harga untuk 1 tiket per sesi
  multi: number; // Harga untuk > 1 tiket per sesi
};

export const GEN14 = [
  "Afera Putri", "Carissa Dini", "Christabella Bonita", "Fahira Putri", "Fatimah Azzahra",
  "Heidi Suyangga", "Maxine Faye Lee", "Putry Jazyta", "Ralyne Van Irwan", "Sona Kalyana",
];

export const VC_GENERAL_RATE = 25000;

export const GENERAL_RATES = {
  "2-Shot": 45000,
  "Meet & Greet": 25000,
  "Video Call": VC_GENERAL_RATE,
};

export const usesAccountPricing = (event: EventName): event is keyof typeof GENERAL_RATES =>
  event === "2-Shot" || event === "Meet & Greet" || event === "Video Call";

export const tierLimit = (event: Exclude<EventName, "Konser">, member: string) =>
  event === "Meet & Greet" && !GEN14.includes(member) ? 4 : 1;

const base = [
  "Anindya Ramadhani", "Bong Aprilli", "Celline Thefannie", "Cynthia Yaputera",
  "Dena Natalia", "Daisy Natalia", "Febriola Sinambela", "Hagia Sopia", "Helisma Putri",
  "Humaira Ramadhani", "Jesslyn Elly", "Nayla Suji", "Nina Tutachia", "Raisha Syifa",
  "Shabilqis Naila", "Victoria Kimberly", ...GEN14,
];
const mid = [
  "Astrella Virgiananda", "Aurellia", "Fritzy Rosmerian", "Jazzlyn Agatha Trisha",
  "Jessica Chandra", "Lulu Salsabila", "Mikaela Kusjanto", "Ribka Budiman",
];
const premium = [
  "Aurhel Alana", "Cornelia Vanisa", "Fiony Alveria", "Freya Jayawardana", "Feni Fitriyanti",
  "Gabriella Abigail", "Gita Sekar Andarini", "Grace Octaviani", "Greesella Adhalia",
  "Indah Cahya", "Jemima Evodie", "Marsha Lenathea", "Michelle Alexandra",
  "Michelle Levia", "Nur Intan", "Jacqueline Immanuela",
];
const top = [
  "Abigail Rachel Lie", "Adeline Wijaya", "Angelina Christy",
  "Catherina Vallencia", "Hillary Abigail", "Oline Manuel",
];

const tier = (members: string[], level: number, single: number, multiple?: number): Rate[] =>
  members.map((member) => [member, `Tier ${level}`, single, multiple]);

export const VC_OFC_RATES: Record<string, VcOfcRate> = {
  "Abigail Rachel Lie": { single: 55000, multi: 65000 },
  "Adeline Wijaya": { single: 45000, multi: 55000 },
  "Afera Putri": { single: 15000, multi: 25000 },
  "Angelina Christy": { single: 45000, multi: 55000 },
  "Anindya Ramadhani": { single: 15000, multi: 25000 },
  "Astrella Virgiananda": { single: 25000, multi: 30000 },
  "Aurellia": { single: 25000, multi: 30000 },
  "Aurhel Alana": { single: 25000, multi: 30000 },
  "Bong Aprilli": { single: 15000, multi: 25000 },
  "Carissa Dini": { single: 15000, multi: 25000 },
  "Catherina Vallencia": { single: 55000, multi: 65000 },
  "Celline Thefannie": { single: 15000, multi: 25000 },
  "Christabella Bonita": { single: 15000, multi: 25000 },
  "Cornelia Vanisa": { single: 25000, multi: 30000 },
  "Cynthia Yaputera": { single: 15000, multi: 25000 },
  "Dena Natalia": { single: 15000, multi: 25000 },
  "Daisy Natalia": { single: 15000, multi: 25000 },
  "Fahira Putri": { single: 15000, multi: 25000 },
  "Fatimah Azzahra": { single: 15000, multi: 25000 },
  "Febriola Sinambela": { single: 15000, multi: 25000 },
  "Feni Fitriyanti": { single: 30000, multi: 35000 },
  "Fiony Alveria": { single: 30000, multi: 35000 },
  "Fritzy Rosmerian": { single: 25000, multi: 30000 },
  "Gabriella Abigail": { single: 25000, multi: 30000 },
  "Gita Sekar Andarini": { single: 25000, multi: 30000 },
  "Grace Octaviani": { single: 30000, multi: 35000 },
  "Greesella Adhalia": { single: 30000, multi: 35000 },
  "Hagia Sopia": { single: 15000, multi: 25000 },
  "Heidi Suyangga": { single: 15000, multi: 25000 },
  "Helisma Putri": { single: 15000, multi: 25000 },
  "Hillary Abigail": { single: 45000, multi: 55000 },
  "Humaira Ramadhani": { single: 15000, multi: 25000 },
  "Indah Cahya": { single: 30000, multi: 35000 },
  "Jacqueline Immanuela": { single: 25000, multi: 30000 },
  "Jazzlyn Agatha Trisha": { single: 25000, multi: 30000 },
  "Jemima Evodie": { single: 25000, multi: 30000 },
  "Jessica Chandra": { single: 25000, multi: 30000 },
  "Jesslyn Elly": { single: 15000, multi: 25000 },
  "Kathrina Irene": { single: 15000, multi: 25000 },
  "Lulu Salsabila": { single: 25000, multi: 30000 },
  "Marsha Lenathea": { single: 30000, multi: 35000 },
  "Maxine Faye Lee": { single: 15000, multi: 25000 },
  "Michelle Alexandra": { single: 30000, multi: 35000 },
  "Michelle Levia": { single: 30000, multi: 35000 },
  "Mikaela Kusjanto": { single: 25000, multi: 30000 },
  "Mutiara Azzahra": { single: 15000, multi: 25000 },
  "Nayla Suji": { single: 15000, multi: 25000 },
  "Nina Tutachia": { single: 15000, multi: 25000 },
  "Nur Intan": { single: 30000, multi: 35000 },
  "Oline Manuel": { single: 45000, multi: 55000 },
  "Putry Jazyta": { single: 15000, multi: 25000 },
  "Freya Jayawardana": { single: 30000, multi: 35000 },
  "Raisha Syifa": { single: 15000, multi: 25000 },
  "Ralyne Van Irwan": { single: 15000, multi: 25000 },
  "Ribka Budiman": { single: 25000, multi: 30000 },
  "Shabilqis Naila": { single: 15000, multi: 25000 },
  "Sona Kalyana": { single: 15000, multi: 25000 },
  "Victoria Kimberly": { single: 15000, multi: 25000 },
};

export function getVideoCallSessionFee(
  member: string,
  accountType: "General" | "OFC" | string,
  quantity: number,
): number | null {
  if (accountType === "General") return VC_GENERAL_RATE;
  const rate = VC_OFC_RATES[member];
  if (!rate) return null;
  return quantity > 1 ? rate.multi : rate.single;
}

export const RATES: Record<Exclude<EventName, "Konser">, readonly Rate[]> = {
  "Meet & Greet": [
    ...tier([...base, "Kathrina Irene", "Mutiara Azzahra"], 1, 20000, 25000),
    ...tier([...mid, "Jacqueline Immanuela"], 2, 25000, 30000),
    ...tier(premium, 3, 30000, 35000),
    ...tier(top, 4, 45000, 55000),
  ],
  "2-Shot": [
    ...tier(base, 1, 40000),
    ...tier([...mid, "Kathrina Irene", "Mutiara Azzahra"], 2, 45000),
    ...tier(premium, 3, 60000),
    ...tier(top, 4, 85000),
  ],
  "Video Call": [
    ...tier([
      "Afera Putri", "Anindya Ramadhani", "Bong Aprilli", "Carissa Dini",
      "Celline Thefannie", "Christabella Bonita", "Cynthia Yaputera", "Dena Natalia",
      "Daisy Natalia", "Fahira Putri", "Fatimah Azzahra", "Febriola Sinambela",
      "Hagia Sopia", "Heidi Suyangga", "Helisma Putri", "Humaira Ramadhani",
      "Jesslyn Elly", "Kathrina Irene", "Maxine Faye Lee", "Mutiara Azzahra",
      "Nayla Suji", "Nina Tutachia", "Putry Jazyta", "Raisha Syifa",
      "Ralyne Van Irwan", "Shabilqis Naila", "Sona Kalyana", "Victoria Kimberly",
    ], 1, 15000, 25000),
    ...tier([
      "Astrella Virgiananda", "Aurellia", "Aurhel Alana", "Cornelia Vanisa",
      "Fritzy Rosmerian", "Gabriella Abigail", "Gita Sekar Andarini", "Jacqueline Immanuela",
      "Jazzlyn Agatha Trisha", "Jemima Evodie", "Jessica Chandra", "Lulu Salsabila",
      "Mikaela Kusjanto", "Ribka Budiman",
    ], 2, 25000, 30000),
    ...tier([
      "Feni Fitriyanti", "Fiony Alveria", "Freya Jayawardana", "Grace Octaviani",
      "Greesella Adhalia", "Indah Cahya", "Marsha Lenathea", "Michelle Alexandra",
      "Michelle Levia", "Nur Intan",
    ], 3, 30000, 35000),
    ...tier([
      "Adeline Wijaya", "Angelina Christy", "Hillary Abigail", "Oline Manuel",
    ], 4, 45000, 55000),
    ...tier([
      "Abigail Rachel Lie", "Catherina Vallencia",
    ], 5, 55000, 65000),
  ],
};

export const NAME_ALIASES: Record<string, string> = {
  "Abigail Rachel Lie": "Abigail Rachel",
  "Celline Thefannie": "Celline Thefani",
  "Cornelia Vanisa": "Cornelia Vanisha",
  "Daisy Natalia": "Desy Natalia",
  "Hagia Sopia": "Hagia Sophia",
  "Gabriella Abigail": "Gabriela Abigail",
  "Jazzlyn Agatha Trisha": "Jazzlyn Trisha",
};