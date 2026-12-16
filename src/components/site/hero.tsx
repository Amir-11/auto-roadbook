import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { Headset, Minus, Pause, Plane, Play, Plus, Receipt, ShieldCheck } from "lucide-react";
import { useApp } from "./app-context";
import { BookingBar } from "./booking-bar";
import { Magnetic } from "./bits";
import type { Hotspot } from "./showroom-scene";
import { FLEET } from "@/lib/fleet";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

const ShowroomScene = lazy(() => import("./showroom-scene"));

const PAINTS = [
  { id: "pearl", hex: "#e9e9ec", fr: "Blanc nacré", en: "Pearl white" },
  { id: "amber", hex: "#ff5a0a", fr: "Orange Minutes", en: "Minutes orange" },
  { id: "titan", hex: "#6f7682", fr: "Gris titane", en: "Titanium grey" },
  { id: "obsidian", hex: "#1a1b21", fr: "Noir obsidienne", en: "Obsidian black" },
];

function StageFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="size-40 animate-pulse rounded-full border border-primary/40" />
    </div>
  );
}

export function Hero() {
  const { tr, lang, money } = useApp();
  const reduced = useReducedMotion();
  const [paint, setPaint] = useState("pearl");
  const [playing, setPlaying] = useState(true);
  const [distance, setDistance] = useState(9.5);
  const isMobile = useIsMobile();
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageVisible, setStageVisible] = useState(true);
  // The 3D code is heavy: start it only once the page is interactive.
  const [stageMounted, setStageMounted] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setStageMounted(true), 300);
    const el = stageRef.current;
    if (!el) return () => window.clearTimeout(id);
    const io = new IntersectionObserver((entries) => setStageVisible(entries.some((e) => e.isIntersecting)));
    io.observe(el);
    return () => {
      window.clearTimeout(id);
      io.disconnect();
    };
  }, []);

  const fromPrice = Math.min(...FLEET.map((c) => c.pricePerDay));
  const fromDeposit = Math.min(...FLEET.map((c) => c.deposit));
  const paintHex = PAINTS.find((p) => p.id === paint)?.hex ?? "#e9e9ec";

  const hotspots: Hotspot[] = [
    {
      id: "fuel",
      label: tr("Consommation", "Fuel efficiency"),
      value: tr("Dès 4,4 L/100", "From 4.4 L/100"),
      detail: tr("Valeur indicative pour nos citadines.", "Indicative figure for our city cars."),
    },
    {
      id: "trunk",
      label: tr("Volume du coffre", "Trunk capacity"),
      value: tr("2 à 4 valises", "2 to 4 suitcases"),
      detail: tr("De la citadine au monospace 7 places.", "From city car to 7-seat minivan."),
    },
    {
      id: "insurance",
      label: tr("Assurance", "Insurance coverage"),
      value: tr("Complète incluse", "Full cover included"),
      detail: tr("Assistance 24h/24 partout en Tunisie.", "24/7 assistance anywhere in Tunisia."),
    },
    {
      id: "deposit",
      label: tr("Caution", "Deposit amount"),
      value: `${tr("Dès", "From")} ${money(fromDeposit)}`,
      detail: tr("Réglée à l'agence à la prise du véhicule.", "Settled with the agency at pick-up."),
    },
  ];

  const perks = [
    { icon: Plane, text: tr("Livraison gratuite TUN · DJE · NBE · MIR", "Free delivery TUN · DJE · NBE · MIR") },
    { icon: Headset, text: tr("Conciergerie 24h/24, 7j/7", "24/7 concierge") },
    { icon: Receipt, text: tr("Prix clairs en dinars (DT)", "Transparent pricing in dinars (DT)") },
  ];

  return (
    <section id="top" className="relative isolate overflow-hidden pt-24 sm:pt-28">
      <div className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:gap-4">
        <motion.div
          className="relative z-10 flex flex-col justify-center py-4 lg:py-12"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
        >
          {[
            <p key="e" className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-primary-glow" />
              {tr("Location de voitures · Tunisie", "Car rental · Tunisia")}
            </p>,
            <h1 key="h" className="mt-5 text-[2.6rem] leading-[1.04] font-extrabold sm:text-6xl sm:whitespace-nowrap lg:text-[3.3rem] xl:text-6xl">
              {tr("Roulez en Tunisie.", "Drive Tunisia.")}
              <br />
              <span className="text-gradient">{tr("Sans compromis.", "No Compromise.")}</span>
            </h1>,
            <p key="p" className="mt-5 max-w-md text-base text-muted-foreground sm:text-lg">
              {tr(
                "Véhicules récents, tarifs clairs, retrait ou livraison à l'aéroport et assistance 7j/7. Réservez en quelques secondes.",
                "Recent cars, clear rates, pick-up or airport delivery and 7-day assistance. Book in seconds.",
              )}
            </p>,
            <ul key="u" className="mt-6 space-y-2.5">
              {perks.map((p) => (
                <li key={p.text} className="flex items-center gap-3 text-sm">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary-glow">
                    <p.icon className="size-4" />
                  </span>
                  {p.text}
                </li>
              ))}
            </ul>,
            <div key="c" className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <Button asChild variant="hero" size="xl">
                  <a href="#flotte">{tr("Voir nos voitures", "See our cars")}</a>
                </Button>
              </Magnetic>
              <Button asChild variant="glass" size="xl">
                <a href="#enchere">{tr("Faire négocier les agences", "Let agencies bid")}</a>
              </Button>
            </div>,
          ].map((el) => (
            <motion.div
              key={el.key}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
              transition={{ type: "spring", stiffness: 90, damping: 18 }}
            >
              {el}
            </motion.div>
          ))}
        </motion.div>

        <div className="relative">
          <div ref={stageRef} className="relative h-[340px] overflow-hidden rounded-3xl border border-border sm:h-[460px] lg:h-[560px]">
            <ClientOnly fallback={<StageFallback />}>
              {stageMounted ? (
                <Suspense fallback={<StageFallback />}>
                  <ShowroomScene
                    paint={paintHex}
                    hotspots={hotspots}
                    spinning={playing && !reduced}
                    distance={distance}
                    active={stageVisible}
                    lite={isMobile}
                  />
                </Suspense>
              ) : (
                <StageFallback />
              )}
            </ClientOnly>
            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
              <div className="glass rounded-2xl px-4 py-2.5">
                <p className="text-xs text-muted-foreground">{tr("Showroom 3D", "3D showroom")}</p>
                <p className="font-display text-base font-bold">{tr("Location dès", "Rental from")}</p>
                <p className="font-mono text-sm">
                  <span className="text-gradient font-bold">{money(fromPrice)}</span>
                  <span className="text-muted-foreground"> / {tr("jour", "day")}</span>
                </p>
              </div>
              <div className="glass pointer-events-auto flex flex-col gap-1 rounded-full p-1">
                <StageButton label={tr("Zoom avant", "Zoom in")} onClick={() => setDistance((d) => Math.max(6.5, d - 1))}>
                  <Plus className="size-4" />
                </StageButton>
                <StageButton label={tr("Zoom arrière", "Zoom out")} onClick={() => setDistance((d) => Math.min(12, d + 1))}>
                  <Minus className="size-4" />
                </StageButton>
                <StageButton
                  label={playing ? tr("Arrêter la rotation", "Stop rotation") : tr("Lancer la rotation", "Start rotation")}
                  onClick={() => setPlaying((p) => !p)}
                >
                  {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                </StageButton>
              </div>
            </div>
            <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-mono text-[11px] tracking-widest text-muted-foreground uppercase">
              {tr("Glissez pour tourner · touchez les points", "Drag to rotate · tap the dots")}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {tr("Modèle 3D d'exposition · choisissez la teinte", "3D display model · pick a colour")}
            </p>
            <div role="group" aria-label={tr("Couleur", "Colour")} className="flex items-center gap-2">
              {PAINTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={p[lang]}
                  aria-pressed={p.id === paint}
                  title={p[lang]}
                  onClick={() => setPaint(p.id)}
                  style={{ backgroundColor: p.hex }}
                  className={cn(
                    "size-7 cursor-pointer rounded-full border border-white/25 transition-transform hover:scale-110",
                    p.id === paint && "ring-2 ring-primary-glow ring-offset-2 ring-offset-background",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="relative z-10 mx-auto mt-8 max-w-7xl px-4 sm:px-6">
        <BookingBar />
      </div>
    </section>
  );
}

function StageButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
    >
      {children}
    </button>
  );
}
