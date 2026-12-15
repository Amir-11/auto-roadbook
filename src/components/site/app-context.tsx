import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { enUS, fr as frLocale } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { formatMoney, rentalDays, type AddonId, type Currency } from "@/lib/pricing";

export type Lang = "fr" | "en";

export interface BookingIntent {
  source: "reservation" | "auction" | "lld";
  carId?: string;
  note?: string;
}

interface AppState {
  lang: Lang;
  setLang: (l: Lang) => void;
  tr: (fr: string, en: string) => string;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  money: (tnd: number) => string;
  pickup: string;
  setPickup: (id: string) => void;
  dropoff: string;
  setDropoff: (id: string) => void;
  differentDropoff: boolean;
  setDifferentDropoff: (v: boolean) => void;
  range: DateRange | undefined;
  setRange: (r: DateRange | undefined) => void;
  pickupTime: string;
  setPickupTime: (t: string) => void;
  returnTime: string;
  setReturnTime: (t: string) => void;
  days: number;
  formatDate: (d: Date | undefined, time?: string) => string;
  selectedCarId: string;
  setSelectedCarId: (id: string) => void;
  addons: AddonId[];
  toggleAddon: (id: AddonId) => void;
  compare: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  booking: BookingIntent | null;
  openBooking: (b: BookingIntent) => void;
  closeBooking: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}

function withTime(d: Date, time: string): Date {
  const [h = "10", m = "00"] = time.split(":");
  const out = new Date(d);
  out.setHours(Number(h), Number(m), 0, 0);
  return out;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("fr");
  const [currency, setCurrency] = useState<Currency>("TND");
  const [pickup, setPickup] = useState("tun");
  const [dropoff, setDropoff] = useState("tun");
  const [differentDropoff, setDifferentDropoff] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>(undefined);
  const [pickupTime, setPickupTime] = useState("10:00");
  const [returnTime, setReturnTime] = useState("10:00");
  const [selectedCarId, setSelectedCarId] = useState("picanto");
  const [addons, setAddons] = useState<AddonId[]>(["delivery"]);
  const [compare, setCompare] = useState<string[]>([]);
  const [booking, setBooking] = useState<BookingIntent | null>(null);

  // Default dates depend on "today", so they are set after the page loads in the browser.
  useEffect(() => {
    const from = new Date();
    from.setDate(from.getDate() + 1);
    from.setHours(0, 0, 0, 0);
    const to = new Date(from);
    to.setDate(to.getDate() + 3);
    setRange({ from, to });
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const days = useMemo(() => {
    if (!range?.from || !range.to) return 3;
    return rentalDays(withTime(range.from, pickupTime), withTime(range.to, returnTime));
  }, [range, pickupTime, returnTime]);

  const tr = useCallback((f: string, e: string) => (lang === "fr" ? f : e), [lang]);
  const money = useCallback((tnd: number) => formatMoney(tnd, currency), [currency]);
  const formatDate = useCallback(
    (d: Date | undefined, time?: string) => {
      if (!d) return "—";
      const s = format(d, "d MMM yyyy", { locale: lang === "fr" ? frLocale : enUS });
      return time ? `${s} · ${time}` : s;
    },
    [lang],
  );

  const toggleAddon = useCallback(
    (id: AddonId) => setAddons((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id])),
    [],
  );
  const toggleCompare = useCallback(
    (id: string) =>
      setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id])),
    [],
  );

  const value: AppState = {
    lang,
    setLang,
    tr,
    currency,
    setCurrency,
    money,
    pickup,
    setPickup,
    dropoff,
    setDropoff,
    differentDropoff,
    setDifferentDropoff,
    range,
    setRange,
    pickupTime,
    setPickupTime,
    returnTime,
    setReturnTime,
    days,
    formatDate,
    selectedCarId,
    setSelectedCarId,
    addons,
    toggleAddon,
    compare,
    toggleCompare,
    clearCompare: () => setCompare([]),
    booking,
    openBooking: setBooking,
    closeBooking: () => setBooking(null),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
