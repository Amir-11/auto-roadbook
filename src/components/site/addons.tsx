import { useState } from "react";
import { Baby, CalendarRange, Car as CarIcon, Truck, UserPlus } from "lucide-react";
import { useApp } from "./app-context";
import { Magnetic, Reveal, SectionHeading } from "./bits";
import { FLEET, carById } from "@/lib/fleet";
import { ADDON_PRICES, lldMonthly, quote, type AddonId } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

function CarSelect({ value, onChange, label }: { value: string; onChange: (id: string) => void; label: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-11 w-full rounded-xl border-border bg-background/50">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {FLEET.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Addons() {
  const { tr, money, days, addons, toggleAddon, selectedCarId, setSelectedCarId, openBooking } = useApp();
  const [months, setMonths] = useState(6);
  const [lldCarId, setLldCarId] = useState("p208");
  const car = carById(selectedCarId) ?? FLEET[0]!;
  const lldCar = carById(lldCarId) ?? FLEET[0]!;
  const q = quote(car.pricePerDay, days, addons);
  const monthly = lldMonthly(lldCar.pricePerDay);

  const tiles: { id: AddonId; icon: typeof Truck; title: string; text: string; className: string }[] = [
    {
      id: "delivery",
      icon: Truck,
      title: tr("Livraison aéroport & domicile", "Airport & home delivery"),
      text: tr(
        "Votre voiture livrée gratuitement à l'aéroport ou à domicile (Tunis, Djerba, Hammamet…).",
        "Your car delivered free to the airport or your door (Tunis, Djerba, Hammamet…).",
      ),
      className: "sm:col-span-2",
    },
    {
      id: "second_driver",
      icon: UserPlus,
      title: tr("2ème conducteur", "2nd driver"),
      text: tr("Ajoutez un conducteur au contrat et partagez la route.", "Add a driver to the contract and share the road."),
      className: "",
    },
    {
      id: "baby_seat",
      icon: Baby,
      title: tr("Siège bébé homologué", "Certified baby seat"),
      text: tr("Voyagez en toute sécurité avec vos enfants.", "Travel safely with your children."),
      className: "",
    },
    {
      id: "chauffeur",
      icon: CarIcon,
      title: tr("Chauffeur privé", "Private chauffeur"),
      text: tr(
        "Transferts VIP, affaires ou aéroport : confort, sécurité et ponctualité.",
        "VIP, business or airport transfers: comfort, safety and punctuality.",
      ),
      className: "sm:col-span-2",
    },
  ];

  return (
    <section id="services" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow={tr("Options & conciergerie", "Add-ons & concierge")}
        title={tr("Composez votre location, voyez le devis en direct.", "Build your rental, watch the quote update.")}
        sub={tr("Activez une option : le total se recalcule instantanément.", "Switch on an option: the total recalculates instantly.")}
      />
      <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-5 sm:grid-cols-3">
          {tiles.map((t, i) => {
            const on = addons.includes(t.id);
            const price = ADDON_PRICES[t.id];
            return (
              <Reveal key={t.id} delay={i * 0.05} className={t.className}>
                <label
                  className={cn(
                    "flex h-full cursor-pointer flex-col rounded-3xl border bg-surface p-5 transition-colors",
                    on ? "border-primary/60 bg-primary/8" : "border-border hover:border-primary/30",
                  )}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className={cn("flex size-11 items-center justify-center rounded-2xl", on ? "bg-gradient-primary text-primary-foreground" : "bg-accent text-foreground")}>
                      <t.icon className="size-5" />
                    </span>
                    <Switch checked={on} onCheckedChange={() => toggleAddon(t.id)} aria-label={t.title} />
                  </span>
                  <span className="mt-4 text-lg font-bold font-display">{t.title}</span>
                  <span className="mt-1 flex-1 text-sm text-muted-foreground">{t.text}</span>
                  <span className="mt-4 font-mono text-sm">
                    {price === 0 ? (
                      <span className="text-success">{tr("Gratuit", "Free")}</span>
                    ) : (
                      <>
                        + {money(price)} <span className="text-muted-foreground">/ {tr("jour", "day")}</span>
                      </>
                    )}
                  </span>
                </label>
              </Reveal>
            );
          })}

          <Reveal className="sm:col-span-3" delay={0.1}>
            <div className="rounded-3xl border border-border bg-surface p-5 sm:p-6">
              <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-lg font-bold font-display">
                    <CalendarRange className="size-5 text-primary-glow" />
                    {tr("Location longue durée (LLD)", "Long-term leasing (LLD)")}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {tr("Tarifs préférentiels pour expatriés, entreprises et particuliers.", "Preferential rates for expats, companies and individuals.")}
                  </p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2 sm:items-end">
                    <CarSelect value={lldCarId} onChange={setLldCarId} label={tr("Voiture en LLD", "Leasing car")} />
                    <div>
                      <p className="mb-3 flex justify-between text-sm">
                        <span className="text-muted-foreground">{tr("Durée", "Duration")}</span>
                        <span className="font-mono">
                          {months} {tr("mois", "months")}
                        </span>
                      </p>
                      <Slider aria-label={tr("Durée en mois", "Duration in months")} min={1} max={24} step={1} value={[months]} onValueChange={(v) => setMonths(v[0] ?? 1)} />
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-border bg-background/50 p-4 sm:w-56">
                  <p className="text-xs text-muted-foreground">{tr("Estimation mensuelle", "Monthly estimate")}</p>
                  <p className="text-gradient font-mono text-2xl font-bold">{money(monthly)}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {money(monthly * months)} · {months} {tr("mois", "months")}
                  </p>
                  <Button
                    variant="outline"
                    className="mt-3 h-10 w-full rounded-xl bg-transparent"
                    onClick={() =>
                      openBooking({
                        source: "lld",
                        carId: lldCar.id,
                        note: tr(`Location longue durée — ${months} mois`, `Long-term leasing — ${months} months`),
                      })
                    }
                  >
                    {tr("Demander un devis", "Request a quote")}
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <aside className="glass sticky top-24 rounded-3xl p-5 shadow-card sm:p-6" aria-label={tr("Votre devis", "Your quote")}>
            <p className="font-mono text-xs tracking-[0.2em] text-primary-glow uppercase">{tr("Votre devis", "Your quote")}</p>
            <div className="mt-4">
              <CarSelect value={car.id} onChange={setSelectedCarId} label={tr("Voiture", "Car")} />
            </div>
            <img src={car.image} alt={car.name} width={320} height={180} loading="lazy" className="mx-auto mt-4 h-28 w-auto object-contain" />
            <dl className="mt-4 space-y-2.5 font-mono text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">
                  {money(car.pricePerDay)} × {q.days} {tr("j", "d")}
                </dt>
                <dd>{money(q.base)}</dd>
              </div>
              {q.discount > 0 ? (
                <div className="flex justify-between gap-3 text-success">
                  <dt>
                    {tr("Remise", "Discount")} −{Math.round(q.rate * 100)}%
                  </dt>
                  <dd>− {money(q.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{tr("Options", "Add-ons")}</dt>
                <dd>{money(q.addons)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-border pt-3">
                <dt className="font-sans font-semibold">{tr("Total", "Total")}</dt>
                <dd data-testid="quote-total" className="text-gradient text-2xl font-bold">
                  {money(q.total)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-xs text-muted-foreground">
                <dt>{tr("Caution (à la prise du véhicule)", "Deposit (at pick-up)")}</dt>
                <dd>{money(car.deposit)}</dd>
              </div>
            </dl>
            <Magnetic className="mt-5 w-full">
              <Button variant="hero" className="h-12 w-full rounded-xl text-base" onClick={() => openBooking({ source: "reservation", carId: car.id })}>
                {tr("Réserver ce devis", "Book this quote")}
              </Button>
            </Magnetic>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
