import { useState } from "react";
import { enUS, fr as frLocale } from "date-fns/locale";
import { CalendarDays, Check, ChevronsUpDown, Clock, MapPin, Plane, Search } from "lucide-react";
import { useApp } from "./app-context";
import { Magnetic } from "./bits";
import { PLACES, placeById } from "@/lib/fleet";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useIsMobile } from "@/hooks/use-mobile";

const TIMES = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, "0");
  return `${h}:${i % 2 ? "30" : "00"}`;
});

const fieldCls =
  "flex h-14 w-full min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/50 px-3.5 text-left transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring";

export function PlacePicker({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (id: string) => void;
  label: string;
}) {
  const { lang, tr } = useApp();
  const [open, setOpen] = useState(false);
  const place = placeById(value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" role="combobox" aria-expanded={open} aria-label={label} className={fieldCls}>
          <MapPin className="size-4 shrink-0 text-primary-glow" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] text-muted-foreground">{label}</span>
            <span className="block truncate text-sm font-medium">
              {place ? place[lang] : "—"}
              {place?.code ? <span className="ml-1.5 font-mono text-xs text-muted-foreground">{place.code}</span> : null}
            </span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-64 p-0">
        <Command>
          <CommandInput placeholder={tr("Aéroport ou ville…", "Airport or city…")} />
          <CommandList>
            <CommandEmpty>{tr("Aucun lieu trouvé.", "No place found.")}</CommandEmpty>
            {(["airport", "city"] as const).map((kind) => (
              <CommandGroup key={kind} heading={kind === "airport" ? tr("Aéroports", "Airports") : tr("Villes", "Cities")}>
                {PLACES.filter((p) => p.kind === kind).map((p) => (
                  <CommandItem
                    key={p.id}
                    value={`${p.fr} ${p.en} ${p.code ?? ""}`}
                    onSelect={() => {
                      onChange(p.id);
                      setOpen(false);
                    }}
                  >
                    {kind === "airport" ? <Plane className="size-4" /> : <MapPin className="size-4" />}
                    <span className="flex-1">{p[lang]}</span>
                    {p.code ? <span className="font-mono text-xs text-muted-foreground">{p.code}</span> : null}
                    <Check className={cn("size-4", value === p.id ? "opacity-100" : "opacity-0")} />
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function TimePicker({ value, onChange, label }: { value: string; onChange: (t: string) => void; label: string }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-14 w-full gap-2 rounded-xl border-border bg-background/50 px-3.5 font-mono text-sm">
        <Clock className="size-4 shrink-0 text-primary-glow" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-64">
        {TIMES.map((t) => (
          <SelectItem key={t} value={t} className="font-mono">
            {t}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function BookingBar() {
  const app = useApp();
  const { tr, lang } = app;
  const isMobile = useIsMobile();
  return (
    <div className="glass rounded-3xl p-3 shadow-card sm:p-4">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_7.5rem_7.5rem_auto]">
        <PlacePicker value={app.pickup} onChange={app.setPickup} label={tr("Lieu de prise en charge", "Pick-up location")} />
        <Popover>
          <PopoverTrigger asChild>
            <button type="button" aria-label={tr("Dates de location", "Rental dates")} className={fieldCls}>
              <CalendarDays className="size-4 shrink-0 text-primary-glow" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] text-muted-foreground">
                  {tr("Départ → Retour", "Pick-up → Return")}
                </span>
                <span className="block truncate font-mono text-sm font-medium">
                  {app.formatDate(app.range?.from)} → {app.formatDate(app.range?.to)}
                </span>
              </span>
              <span className="shrink-0 rounded-full bg-primary/15 px-2 py-0.5 font-mono text-xs text-primary-glow">
                {app.days} {tr("j", "d")}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="range"
              numberOfMonths={isMobile ? 1 : 2}
              selected={app.range}
              onSelect={app.setRange}
              disabled={{ before: new Date() }}
              locale={lang === "fr" ? frLocale : enUS}
            />
          </PopoverContent>
        </Popover>
        <div className="grid grid-cols-2 gap-3 lg:contents">
          <TimePicker value={app.pickupTime} onChange={app.setPickupTime} label={tr("Heure de départ", "Pick-up time")} />
          <TimePicker value={app.returnTime} onChange={app.setReturnTime} label={tr("Heure de retour", "Return time")} />
        </div>
        <Magnetic className="w-full lg:w-auto">
          <Button asChild variant="hero" className="h-14 w-full rounded-xl px-6 text-base">
            <a href="#flotte">
              <Search />
              {tr("Voir les prix", "See prices")}
            </a>
          </Button>
        </Magnetic>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3 px-1">
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
          <Switch checked={app.differentDropoff} onCheckedChange={app.setDifferentDropoff} />
          {tr("Restituer la voiture à un autre endroit", "Return the car to a different location")}
        </label>
        {app.differentDropoff ? (
          <div className="w-full sm:w-80">
            <PlacePicker value={app.dropoff} onChange={app.setDropoff} label={tr("Lieu de restitution", "Drop-off location")} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
