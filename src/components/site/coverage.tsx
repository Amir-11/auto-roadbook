import { useState } from "react";
import { MapPin, Plane } from "lucide-react";
import { useApp } from "./app-context";
import { Reveal, SectionHeading, WhatsAppIcon } from "./bits";
import { TUNISIA_PATH } from "./tunisia-path";
import { PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/lib/fleet";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Pin {
  id: string;
  x: number;
  y: number;
  kind: "airport" | "city";
  code?: string;
  fr: string;
  en: string;
  lx: number;
  ly: number;
}

const PINS: Pin[] = [
  { id: "tun", x: 179.2, y: 38.9, kind: "airport", code: "TUN", fr: "Tunis-Carthage", en: "Tunis-Carthage", lx: 16, ly: -8 },
  { id: "nabeul", x: 212.4, y: 66, kind: "city", fr: "Nabeul", en: "Nabeul", lx: 12, ly: 0 },
  { id: "hammamet", x: 203, y: 80, kind: "city", fr: "Hammamet", en: "Hammamet", lx: 12, ly: 6 },
  { id: "nbe", x: 193.1, y: 99.9, kind: "airport", code: "NBE", fr: "Enfidha-Hammamet", en: "Enfidha-Hammamet", lx: 16, ly: 6 },
  { id: "sousse", x: 206, y: 117, kind: "city", fr: "Sousse", en: "Sousse", lx: -58, ly: 4 },
  { id: "mir", x: 215.5, y: 126, kind: "airport", code: "MIR", fr: "Monastir", en: "Monastir", lx: 16, ly: 6 },
  { id: "sfa", x: 209.5, y: 206.7, kind: "airport", code: "SFA", fr: "Sfax-Thyna", en: "Sfax-Thyna", lx: 16, ly: 6 },
  { id: "dje", x: 216, y: 274, kind: "airport", code: "DJE", fr: "Djerba-Zarzis", en: "Djerba-Zarzis", lx: 16, ly: 6 },
];

export function Coverage() {
  const { tr, lang, setPickup } = useApp();
  const [active, setActive] = useState("tun");
  const pin = PINS.find((p) => p.id === active) ?? PINS[0]!;
  const airport = pin.kind === "airport";

  return (
    <section id="couverture" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow={tr("Couverture", "Coverage")}
        title={tr("Partout où vous atterrissez en Tunisie.", "Wherever you land in Tunisia.")}
        sub={tr("5 aéroports et les grandes villes de la côte. Touchez un point pour voir comment récupérer votre voiture.", "5 airports and the main coastal cities. Tap a point to see how to collect your car.")}
      />
      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Reveal>
          <div className="bg-grid relative overflow-hidden rounded-3xl border border-border bg-surface p-4">
            <svg viewBox="-30 -15 420 590" className="mx-auto h-[520px] w-full max-w-md" role="img" aria-label={tr("Carte de la Tunisie", "Map of Tunisia")}>
              <defs>
                <linearGradient id="tn-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--surface-raised)" />
                  <stop offset="1" stopColor="var(--background)" />
                </linearGradient>
              </defs>
              <path d={TUNISIA_PATH} fill="url(#tn-fill)" stroke="var(--primary)" strokeOpacity="0.55" strokeWidth="1.2" strokeLinejoin="round" />
              {PINS.map((p) => {
                const on = p.id === active;
                const r = p.kind === "airport" ? 6 : 4;
                return (
                  <g
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${p[lang]}${p.code ? ` (${p.code})` : ""}`}
                    aria-pressed={on}
                    className="cursor-pointer outline-hidden"
                    onClick={() => setActive(p.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActive(p.id);
                      }
                    }}
                  >
                    <circle cx={p.x} cy={p.y} r={18} fill="transparent" />
                    <circle cx={p.x} cy={p.y} r={r + 7} fill="var(--primary)" opacity={on ? 0.35 : 0.14} />
                    <circle cx={p.x} cy={p.y} r={r} fill={p.kind === "airport" ? "var(--primary-glow)" : "var(--foreground)"} stroke="var(--background)" strokeWidth="1.5" />
                    <text
                      x={p.x + p.lx}
                      y={p.y + p.ly}
                      className={cn("font-mono", on ? "fill-foreground" : "fill-muted-foreground")}
                      fontSize={p.kind === "airport" ? 13 : 11}
                      fontWeight={p.kind === "airport" ? 700 : 400}
                    >
                      {p.code ?? p[lang]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="flex flex-col gap-5">
          <div className="glass rounded-3xl p-6 shadow-card" aria-live="polite">
            <p className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-primary-glow uppercase">
              {airport ? <Plane className="size-4" /> : <MapPin className="size-4" />}
              {airport ? tr("Aéroport", "Airport") : tr("Ville", "City")}
            </p>
            <h3 className="mt-3 text-2xl font-extrabold">
              {pin[lang]} {pin.code ? <span className="font-mono text-base text-muted-foreground">{pin.code}</span> : null}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {airport
                ? tr(
                    "Remise du véhicule directement à l'aéroport, à l'arrivée de votre vol. Indiquez votre numéro de vol dans votre demande : nous vous confirmons le point de rencontre par WhatsApp.",
                    "Your car is handed over right at the airport when your flight lands. Add your flight number to your request and we confirm the meeting point on WhatsApp.",
                  )
                : tr(
                    "Livraison à votre hôtel ou à domicile. Indiquez l'adresse dans votre demande : nous vous confirmons l'horaire par WhatsApp.",
                    "Delivery to your hotel or home. Add the address to your request and we confirm the time on WhatsApp.",
                  )}
            </p>
            <Button asChild variant="outline" className="mt-5 h-11 rounded-xl bg-transparent">
              <a href="#top" onClick={() => setPickup(pin.id)}>
                {tr("Réserver depuis ce lieu", "Book from here")}
              </a>
            </Button>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-6">
            <h3 className="text-xl font-bold">{tr("Assistance WhatsApp 24h/24", "24/7 WhatsApp support")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{tr("Une question, un retard de vol, un changement de plan ? Écrivez-nous.", "A question, a delayed flight, a change of plan? Message us.")}</p>
            <Button asChild className="mt-5 h-12 rounded-xl bg-success px-5 text-base font-semibold text-success-foreground hover:bg-success/90">
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
                <WhatsAppIcon className="size-5" />
                <span className="font-mono">{PHONE_DISPLAY}</span>
              </a>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
