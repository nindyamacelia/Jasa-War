import { RATES } from "./rates";

export const BRAND_NAME = "JOKImPUL";
export const BRAND_BYLINE = "by Nindi";
export const TAGLINE = "Joki War Tiket";
export const WHATSAPP_URL = "https://wa.me/6287864636561";
export const X_URL = "https://x.com/nindyamacelia";
export const PRICE = "Rp 000.000";

export const EVENT_NAMES = ["Meet & Greet", "2-Shot", "Video Call", "Konser"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

export const DATES: Record<Exclude<EventName, "Konser">, string[]> = {
  "Meet & Greet": [
    "Minggu, 6 Desember 2026",
    "Sabtu, 12 Desember 2026",
    "Minggu, 13 Desember 2026",
    "Sabtu, 19 Desember 2026",
  ],
  "2-Shot": ["Minggu, 6 Desember 2026", "Sabtu, 12 Desember 2026", "Minggu, 13 Desember 2026"],
  "Video Call": ["Sabtu, 12 Desember 2026", "Minggu, 13 Desember 2026", "Sabtu, 19 Desember 2026"],
};

const ALL_MEMBERS = [
  "Abigail Rachel Lie",
  "Adeline Wijaya",
  "Afera Putri",
  "Angelina Christy",
  "Anindya Ramadhani",
  "Astrella Virgiananda",
  "Aurellia",
  "Aurhel Alana",
  "Bong Aprilli",
  "Carissa Dini",
  "Catherina Vallencia",
  "Celline Thefannie",
  "Christabella Bonita",
  "Cornelia Vanisa",
  "Cynthia Yaputera",
  "Dena Natalia",
  "Daisy Natalia",
  "Fahira Putri",
  "Fatimah Azzahra",
  "Febriola Sinambela",
  "Feni Fitriyanti",
  "Fiony Alveria",
  "Fritzy Rosmerian",
  "Gabriella Abigail",
  "Gita Sekar Andarini",
  "Grace Octaviani",
  "Greesella Adhalia",
  "Hagia Sopia",
  "Heidi Suyangga",
  "Helisma Putri",
  "Hillary Abigail",
  "Humaira Ramadhani",
  "Indah Cahya",
  "Jacqueline Immanuela",
  "Jazzlyn Agatha Trisha",
  "Jemima Evodie",
  "Jessica Chandra",
  "Jesslyn Elly",
  "Kathrina Irene",
  "Lulu Salsabila",
  "Marsha Lenathea",
  "Maxine Faye Lee",
  "Michelle Alexandra",
  "Michelle Levia",
  "Mikaela Kusjanto",
  "Mutiara Azzahra",
  "Nayla Suji",
  "Nina Tutachia",
  "Nur Intan",
  "Oline Manuel",
  "Putry Jazyta",
  "Freya Jayawardana",
  "Raisha Syifa",
  "Ralyne Van Irwan",
  "Ribka Budiman",
  "Shabilqis Naila",
  "Sona Kalyana",
  "Victoria Kimberly",
];

export const MEMBERS: Record<Exclude<EventName, "Konser">, string[]> = {
  "Meet & Greet": ALL_MEMBERS,
  "2-Shot": ALL_MEMBERS,
  "Video Call": RATES["Video Call"].map(([member]) => member).sort((a, b) => a.localeCompare(b, "id")),
};

export const SESSION_OPTIONS = ["Sesi 1", "Sesi 2", "Sesi 3", "Sesi 4", "Sesi 5", "Sesi 6"];

export const EVENT_SESSIONS: Partial<Record<EventName, string[]>> = {
  "Meet & Greet": SESSION_OPTIONS,
  "2-Shot": SESSION_OPTIONS,
  "Video Call": SESSION_OPTIONS,
};

export const AVATAR_COLORS = [
  "#D62839",
  "#2F5BEA",
  "#14245A",
  "#7A4FE0",
  "#E0732F",
  "#13A37A",
  "#C2308F",
  "#3A86C8",
];

export const CONCERT_RATE_GROUPS = [
  { label: "Cat 1–5", tickets: ["Cat 1", "Cat 2", "Cat 3", "Cat 4", "Cat 5"], price: 199999 },
  { label: "Cat 6–7", tickets: ["Cat 6", "Cat 7"], price: 149999 },
];
export const CONCERT_TICKETS = CONCERT_RATE_GROUPS.flatMap(({ tickets }) => tickets);

export type MockOrder = {
  code: string;
  event: EventName;
  date?: string;
  members?: string[];
  ticket?: string;
  quantity?: number;
  currentStep: number;
  name?: string;
  phone?: string;
  email?: string;
  xUsername?: string;
};

export const MOCK_ORDERS: MockOrder[] = [
  {
    code: "JP-261202-0042",
    event: "Meet & Greet",
    date: DATES["Meet & Greet"][0],
    members: ["Abigail Rachel Lie", "Afera Thalia Putri Eysteinn"],
    currentStep: 3,
  },
  {
    code: "JP-261130-0018",
    event: "2-Shot",
    date: DATES["2-Shot"][1],
    members: ["Adeline Wijaya"],
    currentStep: 4,
  },
  {
    code: "JP-261125-0007",
    event: "Video Call",
    date: DATES["Video Call"][0],
    members: ["Abigail Rachel Lie"],
    currentStep: 5,
  },
];
