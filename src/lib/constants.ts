export const TRADES = [
  { value: "ELECTRICIAN", label: "Electrician", hindi: "बिजली मिस्त्री", prefix: "EL" },
  { value: "PLUMBER", label: "Plumber", hindi: "प्लंबर", prefix: "PL" },
  { value: "CARPENTER", label: "Carpenter", hindi: "बढ़ई", prefix: "CA" },
  { value: "PAINTER", label: "Painter", hindi: "पेंटर", prefix: "PA" },
  { value: "MASON", label: "Mason", hindi: "राजमिस्त्री", prefix: "MA" },
  { value: "AC_TECHNICIAN", label: "AC Technician", hindi: "एसी तकनीशियन", prefix: "AC" },
  { value: "WELDER", label: "Welder", hindi: "वेल्डर", prefix: "WL" },
  { value: "GENERAL", label: "General Handyman", hindi: "सामान्य कारीगर", prefix: "GN" },
] as const;

export type TradeValue = (typeof TRADES)[number]["value"];

export const CITIES = [
  "Bengaluru",
  "Pune",
  "Delhi NCR",
  "Hyderabad",
  "Jaipur",
  "Mumbai",
  "Chennai",
  "Ahmedabad",
] as const;

export function getTradeMeta(trade: string) {
  return (
    TRADES.find((t) => t.value === trade) ?? {
      value: "GENERAL",
      label: trade,
      hindi: "कारीगर",
      prefix: "KS",
    }
  );
}

export function generatePublicCode(trade: string): string {
  const prefix = getTradeMeta(trade).prefix;
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `KS-${prefix}-${randomDigits}`;
}

export const DEMO_ACCOUNTS = [
  {
    label: "Ramesh Kumar (Electrician · Bengaluru)",
    role: "WORKER" as const,
    phone: "9800010001",
    badge: "Worker Demo",
  },
  {
    label: "Suresh Yadav (Plumber · Bengaluru)",
    role: "WORKER" as const,
    phone: "9800010002",
    badge: "Worker Demo",
  },
  {
    label: "Ananya Deshmukh (Homeowner · Bengaluru)",
    role: "CUSTOMER" as const,
    phone: "9800020001",
    badge: "Customer Demo",
  },
  {
    label: "Vikram Mehta (Contractor · Pune)",
    role: "CUSTOMER" as const,
    phone: "9800020002",
    badge: "Customer Demo",
  },
];
