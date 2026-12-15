import { Star } from "lucide-react";
import { useApp } from "./app-context";
import { SectionHeading } from "./bits";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

// Placeholder reviews, shown with an "Exemple" label until real customer reviews are provided.
const REVIEWS = [
  {
    name: "Client 1",
    fr: "Exemple d'avis : prise du véhicule rapide à l'aéroport, voiture propre et conforme à la réservation.",
    en: "Sample review: quick handover at the airport, clean car, exactly as booked.",
  },
  {
    name: "Client 2",
    fr: "Exemple d'avis : réponse rapide, prix clair dès le départ et aucune surprise au retour du véhicule.",
    en: "Sample review: fast reply, a clear price from the start and no surprises on return.",
  },
  {
    name: "Client 3",
    fr: "Exemple d'avis : équipe disponible pendant tout le séjour et livraison à l'hôtel à l'heure.",
    en: "Sample review: the team was reachable throughout the stay and hotel delivery was on time.",
  },
];

function Stars() {
  return (
    <span className="flex gap-0.5" aria-label="5/5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} className="size-4 fill-primary-glow text-primary-glow" />
      ))}
    </span>
  );
}

export function Reviews() {
  const { tr } = useApp();
  return (
    <section id="avis" className="border-y border-border bg-surface/40 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={tr("Avis clients", "Customer reviews")} title={tr("L'expérience de nos clients", "What our customers say")} />
          <p className="rounded-2xl border border-dashed border-border px-5 py-3 text-xs text-muted-foreground">
            {tr("Exemples d'avis — vos vrais avis clients viendront ici.", "Sample reviews — your real customer reviews will go here.")}
          </p>
        </div>
        <Carousel opts={{ align: "start", dragFree: true }} className="mt-10">
          <CarouselContent className="-ml-5 cursor-grab active:cursor-grabbing">
            {REVIEWS.map((r) => (
              <CarouselItem key={r.name} className="pl-5 sm:basis-1/2 lg:basis-1/3">
                <figure className="flex h-full flex-col rounded-3xl border border-border bg-surface p-6">
                  <Stars />
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground select-none">“{tr(r.fr, r.en)}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-gradient-primary font-display font-bold text-primary-foreground">
                      {r.name.charAt(0)}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{r.name}</span>
                      <span className="block text-xs text-muted-foreground">{tr("Exemple", "Sample")}</span>
                    </span>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="mt-6 flex justify-end gap-2">
            <CarouselPrevious className="static translate-y-0" />
            <CarouselNext className="static translate-y-0" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
