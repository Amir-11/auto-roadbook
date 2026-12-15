import picanto from "@/assets/cars/picanto.webp.asset.json";
import p208 from "@/assets/cars/p208.webp.asset.json";
import polo from "@/assets/cars/polo.webp.asset.json";
import duster from "@/assets/cars/duster.webp.asset.json";
import sportage from "@/assets/cars/sportage.webp.asset.json";
import octavia from "@/assets/cars/octavia.webp.asset.json";
import classec from "@/assets/cars/classec.webp.asset.json";
import jogger from "@/assets/cars/jogger.webp.asset.json";
import p5008 from "@/assets/cars/p5008.webp.asset.json";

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
  { id: "picanto", name: "Kia Picanto", category: "citadine", pricePerDay: 70, deposit: 1500, transmission: "BVM", seats: 4, bags: 2, image: picanto.url },
  { id: "p208", name: "Peugeot 208", category: "berline", pricePerDay: 85, deposit: 2000, transmission: "BVM", seats: 5, bags: 2, image: p208.url },
  { id: "polo", name: "Volkswagen Polo", category: "berline", pricePerDay: 90, deposit: 2000, transmission: "BVM", seats: 5, bags: 2, image: polo.url },
  { id: "duster", name: "Dacia Duster", category: "suv", pricePerDay: 110, deposit: 2500, transmission: "BVM", seats: 5, bags: 3, image: duster.url },
  { id: "sportage", name: "Kia Sportage BVA", category: "suv", pricePerDay: 180, deposit: 4000, transmission: "BVA", seats: 5, bags: 4, image: sportage.url },
  { id: "octavia", name: "Skoda Octavia BVA", category: "luxe", pricePerDay: 150, deposit: 3000, transmission: "BVA", seats: 5, bags: 4, image: octavia.url },
  { id: "classec", name: "Mercedes-Benz Classe C", category: "luxe", pricePerDay: 320, deposit: 8000, transmission: "BVA", seats: 5, bags: 3, image: classec.url },
  { id: "jogger", name: "Dacia Jogger", category: "monospace", pricePerDay: 140, deposit: 3000, transmission: "BVM", seats: 7, bags: 4, image: jogger.url },
  { id: "p5008", name: "Peugeot 5008 BVA", category: "monospace", pricePerDay: 220, deposit: 5000, transmission: "BVA", seats: 7, bags: 4, image: p5008.url },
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

// Placeholders until the business gives its real numbers.
export const WHATSAPP_NUMBER = "21600000000";
export const PHONE_DISPLAY = "+216 00 000 000";
