import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Briefcase, Cog, GitCompareArrows, Info, Users, X } from "lucide-react";
import { useApp } from "./app-context";
import { SectionHeading } from "./bits";
import { CATEGORIES, FLEET, carById, type Car, type CategoryId } from "@/lib/fleet";
import { quote } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

function DepositInfo() {
  const { tr } = useApp();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" aria-label={tr("Comment fonctionne la caution ?", "How does the deposit work?")} className="cursor-pointer text-muted-foreground hover:text-foreground">
          <Info className="size-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 text-xs leading-relaxed">
        {tr(
          "La caution est une garantie, pas un paiement : elle est pré-autorisée (bloquée, non débitée) à la prise du véhicule, puis libérée à son retour en bon état.",
          "The deposit is a guarantee, not a payment: it is pre-authorised (held, not charged) at pick-up, then released when the car comes back in good condition.",
        )}
      </TooltipContent>
    </Tooltip>
  );
}

function CarCard({ car, index }: { car: Car; index: number }) {
  const { tr, lang, money, days, compare, toggleCompare, openBooking, setSelectedCarId } = useApp();
  const q = quote(car.pricePerDay, days);
  const cat = CATEGORIES.find((c) => c.id === car.category);
  const inCompare = compare.includes(car.id);
  const compareFull = compare.length >= 3 && !inCompare;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 110, damping: 18, delay: index * 0.05 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-card transition-colors hover:border-primary/40"
    >
      <div className="relative flex h-48 items-end justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_100%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_65%)] px-6 pb-3">
        <span className="absolute top-4 left-4 rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-muted-foreground">
          {cat ? cat[lang] : car.category}
        </span>
        {q.rate > 0 ? (
          <span className="absolute top-4 right-4 rounded-full bg-gradient-primary px-2.5 py-1 font-mono text-xs font-bold text-primary-foreground">
            −{Math.round(q.rate * 100)}%
          </span>
        ) : null}
        <img
          src={car.image}
          alt={car.name}
          width={320}
          height={180}
          loading="lazy"
          className="max-h-36 w-auto object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="truncate text-lg font-bold">{car.name}</h3>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <Users className="size-3.5" /> {car.seats} {tr("places", "seats")}
          </li>
          <li className="flex items-center gap-1.5">
            <Briefcase className="size-3.5" /> {car.bags} {tr("valises", "bags")}
          </li>
          <li className="flex items-center gap-1.5">
            <Cog className="size-3.5" /> {car.transmission === "BVA" ? tr("Automatique", "Automatic") : tr("Manuelle", "Manual")}
          </li>
        </ul>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 border-t border-border pt-4">
          <div className="min-w-0">
            <p className="font-mono">
              {q.rate > 0 ? <span className="mr-2 text-sm text-muted-foreground line-through">{money(car.pricePerDay)}</span> : null}
              <span className="text-2xl font-bold">{money(q.dayPrice)}</span>
              <span className="text-xs text-muted-foreground"> / {tr("jour", "day")}</span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              {tr("Caution", "Deposit")} : {money(car.deposit)} <DepositInfo />
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-muted-foreground">
              {tr("Total", "Total")} · {q.days} {tr("jours", "days")}
            </p>
            <p data-testid={`total-${car.id}`} className="text-gradient font-mono text-lg font-bold">
              {money(q.rental)}
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <Button
            variant="hero"
            className="h-11 rounded-xl"
            onClick={() => {
              setSelectedCarId(car.id);
              openBooking({ source: "reservation", carId: car.id });
            }}
          >
            {tr("Réserver", "Book")}
          </Button>
          <Button
            variant="outline"
            aria-pressed={inCompare}
            disabled={compareFull}
            onClick={() => toggleCompare(car.id)}
            className={cn("h-11 rounded-xl bg-transparent", inCompare && "border-primary text-primary-glow")}
          >
            <GitCompareArrows />
            {inCompare ? tr("Ajoutée", "Added") : tr("Comparer", "Compare")}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

function CompareDrawer({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { tr, money, days, compare, toggleCompare, openBooking } = useApp();
  const cars = compare.map((id) => carById(id)).filter((c): c is Car => !!c);
  const rows: { label: string; get: (c: Car) => string }[] = [
    { label: tr("Prix / jour", "Price / day"), get: (c) => money(quote(c.pricePerDay, days).dayPrice) },
    { label: `${tr("Total", "Total")} (${days} ${tr("j", "d")})`, get: (c) => money(quote(c.pricePerDay, days).rental) },
    { label: tr("Boîte", "Transmission"), get: (c) => c.transmission },
    { label: tr("Caution", "Deposit"), get: (c) => money(c.deposit) },
    { label: tr("Valises", "Luggage"), get: (c) => String(c.bags) },
    { label: tr("Places", "Seats"), get: (c) => String(c.seats) },
  ];
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="border-border bg-surface">
        <div className="mx-auto w-full max-w-4xl px-4 pb-8">
          <DrawerHeader className="px-0">
            <DrawerTitle className="font-display text-2xl">{tr("Comparateur", "Quick compare")}</DrawerTitle>
            <DrawerDescription>{tr("Jusqu'à 3 voitures côte à côte.", "Up to 3 cars side by side.")}</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr>
                  <th className="w-32" />
                  {cars.map((c) => (
                    <th key={c.id} className="p-2 text-left align-bottom font-normal">
                      <img src={c.image} alt="" width={160} height={90} loading="lazy" className="h-20 w-auto object-contain" />
                      <p className="mt-2 font-display font-bold">{c.name}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-border">
                    <th scope="row" className="py-3 pr-2 text-left font-normal text-muted-foreground">
                      {r.label}
                    </th>
                    {cars.map((c) => (
                      <td key={c.id} className="p-2 font-mono">
                        {r.get(c)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t border-border">
                  <td />
                  {cars.map((c) => (
                    <td key={c.id} className="p-2 pt-4">
                      <div className="flex gap-2">
                        <Button
                          variant="hero"
                          size="sm"
                          onClick={() => {
                            onOpenChange(false);
                            openBooking({ source: "reservation", carId: c.id });
                          }}
                        >
                          {tr("Réserver", "Book")}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => toggleCompare(c.id)}>
                          {tr("Retirer", "Remove")}
                        </Button>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export function Fleet() {
  const { tr, lang, days, compare, clearCompare } = useApp();
  const [filter, setFilter] = useState<CategoryId | "all">("all");
  const [drawer, setDrawer] = useState(false);
  const cars = filter === "all" ? FLEET : FLEET.filter((c) => c.category === filter);
  const pills: { id: CategoryId | "all"; label: string }[] = [
    { id: "all", label: tr("Toutes", "All") },
    ...CATEGORIES.map((c) => ({ id: c.id, label: c[lang] })),
  ];
  return (
    <section id="flotte" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          eyebrow={tr("Flotte & prix en direct", "Fleet & live prices")}
          title={tr("Choisissez. Le prix se calcule tout seul.", "Pick a car. The price works itself out.")}
          sub={tr(
            "Changez vos dates dans la barre de réservation : totaux, remises longue durée et caution se mettent à jour instantanément.",
            "Change your dates in the booking bar: totals, long-rental discounts and deposit update instantly.",
          )}
        />
        <p className="rounded-2xl border border-border bg-surface px-4 py-3 font-mono text-xs text-muted-foreground">
          <span className="text-foreground">{days}</span> {tr("jours", "days")} · −10% {tr("dès", "from")} 7 {tr("j", "d")} · −15% {tr("dès", "from")} 14 {tr("j", "d")} · −25% {tr("dès", "from")} 30 {tr("j", "d")}
        </p>
      </div>
      <div role="group" aria-label={tr("Catégorie", "Category")} className="mt-8 flex flex-wrap gap-2">
        {pills.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={filter === p.id}
            onClick={() => setFilter(p.id)}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors",
              filter === p.id
                ? "border-transparent bg-foreground font-semibold text-background"
                : "border-border bg-surface text-muted-foreground hover:text-foreground",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>
      <TooltipProvider delayDuration={100}>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {cars.map((c, i) => (
              <CarCard key={c.id} car={c} index={i} />
            ))}
          </AnimatePresence>
        </div>
      </TooltipProvider>

      <AnimatePresence>
        {compare.length > 0 ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4"
          >
            <div className="glass flex items-center gap-3 rounded-full py-2 pr-2 pl-5 shadow-card">
              <span className="font-mono text-sm">
                {compare.length}/3 {tr("à comparer", "to compare")}
              </span>
              <Button variant="hero" className="rounded-full" onClick={() => setDrawer(true)}>
                {tr("Comparer", "Compare")}
              </Button>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label={tr("Vider le comparateur", "Clear comparison")} onClick={clearCompare}>
                <X />
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <CompareDrawer open={drawer && compare.length > 0} onOpenChange={setDrawer} />
    </section>
  );
}
