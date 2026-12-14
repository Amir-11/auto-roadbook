import agya from "@/assets/cars/agya.webp.asset.json";
import clio from "@/assets/cars/clio.webp.asset.json";
import ibiza from "@/assets/cars/ibiza.webp.asset.json";
import xuv from "@/assets/cars/xuv.webp.asset.json";
import tiggo from "@/assets/cars/tiggo.webp.asset.json";
import mg5 from "@/assets/cars/mg5.webp.asset.json";
import accent from "@/assets/cars/accent.webp.asset.json";
import ertiga from "@/assets/cars/ertiga.webp.asset.json";
import jetour from "@/assets/cars/jetour.webp.asset.json";

export type CategoryId = "citadine" | "berline" | "suv" | "luxe" | "monospace";

export interface Car {
  id: string;
  name: string;
  category: CategoryId;
  pricePerDay: number;
  deposit: number;
  transmission: "BVM" | "BVA";
  seats: number;
  bags: number;
  image: string;
}

export const CATEGORIES: { id: CategoryId; fr: string; en: string }[] = [
  { id: "citadine", fr: "Citadine (Petite)", en: "City (Small)" },
  { id: "berline", fr: "Berline (Moyenne)", en: "Sedan (Medium)" },
  { id: "suv", fr: "SUV", en: "SUV" },
  { id: "luxe", fr: "Luxe", en: "Luxury" },
  { id: "monospace", fr: "Monospace (7 places)", en: "Minivan (7-seater)" },
];

export const FLEET: Car[] = [
  { id: "agya", name: "Toyota Agya BVM", category: "citadine", pricePerDay: 79, deposit: 1500, transmission: "BVM", seats: 5, bags: 2, image: agya.url },
  { id: "clio", name: "Renault Clio 6", category: "berline", pricePerDay: 84, deposit: 2000, transmission: "BVM", seats: 5, bags: 2, image: clio.url },
  { id: "ibiza", name: "Seat Ibiza BVM", category: "berline", pricePerDay: 84, deposit: 2000, transmission: "BVM", seats: 5, bags: 2, image: ibiza.url },
  { id: "xuv", name: "Mahindra XUV 3XO", category: "suv", pricePerDay: 89, deposit: 2000, transmission: "BVM", seats: 5, bags: 3, image: xuv.url },
  { id: "tiggo", name: "Chery Tiggo X3", category: "suv", pricePerDay: 95, deposit: 1500, transmission: "BVM", seats: 5, bags: 3, image: tiggo.url },
  { id: "mg5", name: "MG 5", category: "luxe", pricePerDay: 95, deposit: 2000, transmission: "BVA", seats: 5, bags: 3, image: mg5.url },
  { id: "accent", name: "Hyundai Accent", category: "luxe", pricePerDay: 126, deposit: 3000, transmission: "BVA", seats: 5, bags: 3, image: accent.url },
  { id: "ertiga", name: "Suzuki Ertiga", category: "monospace", pricePerDay: 142, deposit: 5000, transmission: "BVM", seats: 7, bags: 4, image: ertiga.url },
  { id: "jetour", name: "Jetour X70 Plus BVA", category: "monospace", pricePerDay: 189, deposit: 7000, transmission: "BVA", seats: 7, bags: 4, image: jetour.url },
];

export function carById(id: string | null | undefined): Car | undefined {
  return FLEET.find((c) => c.id === id);
}

export interface Place {
  id: string;
  fr: string;
  en: string;
  code?: string;
  kind: "airport" | "city";
}

export const PLACES: Place[] = [
  { id: "tun", fr: "Aéroport Tunis-Carthage", en: "Tunis-Carthage Airport", code: "TUN", kind: "airport" },
  { id: "dje", fr: "Aéroport Djerba-Zarzis", en: "Djerba-Zarzis Airport", code: "DJE", kind: "airport" },
  { id: "nbe", fr: "Aéroport Enfidha-Hammamet", en: "Enfidha-Hammamet Airport", code: "NBE", kind: "airport" },
  { id: "mir", fr: "Aéroport Monastir", en: "Monastir Airport", code: "MIR", kind: "airport" },
  { id: "sfa", fr: "Aéroport Sfax-Thyna", en: "Sfax-Thyna Airport", code: "SFA", kind: "airport" },
  { id: "tunis", fr: "Tunis", en: "Tunis", kind: "city" },
  { id: "hammamet", fr: "Hammamet", en: "Hammamet", kind: "city" },
  { id: "nabeul", fr: "Nabeul", en: "Nabeul", kind: "city" },
  { id: "sousse", fr: "Sousse", en: "Sousse", kind: "city" },
  { id: "monastir", fr: "Monastir", en: "Monastir", kind: "city" },
  { id: "sfax", fr: "Sfax", en: "Sfax", kind: "city" },
  { id: "djerba", fr: "Djerba", en: "Djerba", kind: "city" },
];

export function placeById(id: string | null | undefined): Place | undefined {
  return PLACES.find((p) => p.id === id);
}

export const WHATSAPP_NUMBER = "21621241000";
export const PHONE_DISPLAY = "+216 21 241 000";
