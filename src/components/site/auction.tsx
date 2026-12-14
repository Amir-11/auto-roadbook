import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Gavel, RotateCcw, Star, Timer } from "lucide-react";
import { useApp } from "./app-context";
import { PlacePicker } from "./booking-bar";
import { Magnetic, Reveal, SectionHeading } from "./bits";
import { CATEGORIES, FLEET, placeById, type CategoryId } from "@/lib/fleet";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const WINDOW_SECONDS = 3 * 60 * 60;
// Demo offers: fixed reductions on the list price, shown a few seconds apart.
const DEMO_BIDS = [
  { at: 2, factor: 0.94, rating: 4.6 },
  { at: 5, factor: 0.9, rating: 4.8 },
  { at: 9, factor: 0.86, rating: 4.7 },
];

function clock(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

export function Auction() {
  const { tr, lang, money, days, pickup, setPickup, formatDate, range, openBooking } = useApp();
  const [category, setCategory] = useState<CategoryId>("suv");
  const [elapsed, setElapsed] = useState<number | null>(null);
  const live = elapsed !== null;

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setElapsed((e) => (e === null ? e : Math.min(e + 1, WINDOW_SECONDS))), 1000);
    return () => clearInterval(t);
  }, [live]);

  const classCars = FLEET.filter((c) => c.category === category);
  const city = placeById(pickup);
  const bids = DEMO_BIDS.map((b, i) => {
    const car = classCars[i % classCars.length]!;
    return { ...b, n: i + 1, car, price: Math.round(car.pricePerDay * b.factor) };
  });
  const shown = live ? bids.filter((b) => (elapsed ?? 0) >= b.at) : [];
  const best = shown.length ? Math.min(...shown.map((b) => b.price)) : null;

  const steps = [
    tr("Vous indiquez vos dates, votre ville et votre véhicule.", "You give your dates, city and car class."),
    tr("Les agences partenaires proposent leur tarif en temps réel.", "Partner agencies submit their rate in real time."),
    tr("Vous comparez et confirmez l'offre de votre choix.", "You compare and confirm the offer you prefer."),
  ];
  const facts = [
    { k: tr("Jusqu'à 3", "Up to 3"), v: tr("offres par demande", "offers per request") },
    { k: "3 h", v: tr("de négociation en direct", "of live negotiation") },
    { k: money(0), v: tr("tant que vous n'avez rien choisi", "until you pick an offer") },
  ];

  return (
    <section id="enchere" className="relative isolate overflow-hidden border-y border-border bg-surface/40 py-24">
      <div className="absolute top-0 left-1/2 -z-10 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeading
            eyebrow={tr("Enchère inversée", "Reverse auction")}
            title={
              <>
                {tr("Ne payez plus le premier prix : ", "Stop paying the first price: ")}
                <span className="text-gradient">{tr("faites négocier les agences", "make agencies compete")}</span>
              </>
            }
            sub={tr(
              "Vous envoyez une seule demande et nos agences partenaires en Tunisie se mettent en concurrence pour vous proposer leur meilleur tarif. C'est gratuit et sans engagement.",
              "Send one request and our partner agencies in Tunisia compete to offer you their best rate. It's free, with no commitment.",
            )}
          />
          <ol className="mt-8 space-y-4">
            {steps.map((s, i) => (
              <Reveal key={s} delay={i * 0.08}>
                <li className="flex items-start gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/40 font-mono text-sm text-primary-glow">
                    {i + 1}
                  </span>
                  <span className="pt-1.5 text-sm sm:text-base">{s}</span>
                </li>
              </Reveal>
            ))}
          </ol>
          <dl className="mt-8 grid grid-cols-3 gap-3">
            {facts.map((f) => (
              <div key={f.v} className="rounded-2xl border border-border bg-background/50 p-4">
                <dt className="font-mono text-xl font-bold sm:text-2xl">{f.k}</dt>
                <dd className="mt-1 text-xs text-muted-foreground">{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm text-muted-foreground">
            {tr(
              "Vous ne réglez l'acompte en ligne qu'au moment où vous validez une offre. Le solde et la caution se règlent auprès de l'agence lors de la prise du véhicule.",
              "You only pay the online deposit when you accept an offer. The balance and the security deposit are settled with the agency at pick-up.",
            )}
          </p>
        </div>

        <Reveal>
          <div className="glass rounded-3xl p-5 shadow-card sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Gavel className="size-5 text-primary-glow" />
                {tr("Simulateur d'enchère", "Auction simulator")}
              </h3>
              <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                {tr("Démo", "Demo")}
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <PlacePicker value={pickup} onChange={setPickup} label={tr("Ville ou aéroport", "City or airport")} />
              <Select value={category} onValueChange={(v) => setCategory(v as CategoryId)} disabled={live}>
                <SelectTrigger aria-label={tr("Catégorie de voiture", "Car class")} className="h-14 w-full rounded-xl border-border bg-background/50 px-3.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c[lang]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              {formatDate(range?.from)} → {formatDate(range?.to)} · {days} {tr("jours", "days")}
            </p>

            {!live ? (
              <Magnetic className="mt-5 w-full">
                <Button variant="hero" className="h-14 w-full rounded-xl text-base" onClick={() => setElapsed(0)}>
                  {tr("Lancer ma négociation", "Start my negotiation")} ({money(0)})
                </Button>
              </Magnetic>
            ) : (
              <div className="mt-5">
                <div className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/10 px-4 py-3">
                  <span className="flex items-center gap-2 text-sm">
                    <Timer className="size-4 text-primary-glow" />
                    {tr("Temps restant", "Time left")}
                  </span>
                  <span role="timer" className="font-mono text-2xl font-bold tabular-nums">
                    {clock(WINDOW_SECONDS - (elapsed ?? 0))}
                  </span>
                </div>
                <ul className="mt-4 space-y-3" aria-live="polite">
                  <AnimatePresence initial={false}>
                    {[...shown].reverse().map((b) => (
                      <motion.li
                        key={b.n}
                        layout
                        initial={{ opacity: 0, y: -16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 240, damping: 22 }}
                        className={cn(
                          "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-background/60 p-4",
                          b.price === best ? "border-primary" : "border-border",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-sm font-semibold">
                            <BadgeCheck className="size-4 shrink-0 text-success" />
                            <span className="truncate">
                              {tr("Agence partenaire", "Partner agency")} n°{b.n} · {city ? city[lang] : ""}
                            </span>
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Star className="size-3 fill-primary-glow text-primary-glow" /> {b.rating.toFixed(1)}
                            </span>
                            <span>{b.car.name}</span>
                            <span className="font-mono">
                              {tr("Caution", "Deposit")} {money(b.car.deposit)}
                            </span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-xs text-muted-foreground line-through">{money(b.car.pricePerDay)}</p>
                          <p className="font-mono text-xl font-bold">
                            {money(b.price)}
                            <span className="text-xs font-normal text-muted-foreground">/{tr("j", "d")}</span>
                          </p>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                  {shown.length < DEMO_BIDS.length ? (
                    <li className="flex items-center gap-3 rounded-2xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                      <span className="relative flex size-2.5">
                        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-primary" />
                        <span className="relative size-2.5 rounded-full bg-primary" />
                      </span>
                      {tr("Les agences préparent leur offre…", "Agencies are preparing their offer…")}
                    </li>
                  ) : null}
                </ul>
                <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                  <Button
                    variant="hero"
                    className="h-12 rounded-xl"
                    onClick={() =>
                      openBooking({
                        source: "auction",
                        carId: classCars[0]!.id,
                        note: tr(
                          `Demande d'enchère — catégorie ${CATEGORIES.find((c) => c.id === category)?.fr ?? category}`,
                          `Auction request — class ${CATEGORIES.find((c) => c.id === category)?.en ?? category}`,
                        ),
                      })
                    }
                  >
                    {tr("Envoyer ma vraie demande", "Send my real request")}
                  </Button>
                  <Button variant="outline" className="h-12 rounded-xl bg-transparent" onClick={() => setElapsed(null)}>
                    <RotateCcw />
                    {tr("Recommencer", "Restart")}
                  </Button>
                </div>
              </div>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              {tr(
                "Simulation accélérée à titre d'exemple. Les offres réelles des agences vous sont envoyées par WhatsApp et e-mail.",
                "Sped-up simulation for illustration. Real agency offers are sent to you by WhatsApp and e-mail.",
              )}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
