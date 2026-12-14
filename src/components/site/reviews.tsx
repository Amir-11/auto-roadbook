import { Star } from "lucide-react";
import { useApp } from "./app-context";
import { SectionHeading } from "./bits";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

const GOOGLE_URL =
  "https://www.google.com/maps/place/Auto+Minutes+%E2%80%93+Location+de+voitures+en+Tunisie/@33.8776449,10.8621082,17z/data=!4m8!3m7!1s0x13aaa5b96dd5bd43:0x8bc15d69722fb5fe!8m2!3d33.8776449!4d10.8621082!9m1!1b1!16s%2Fg%2F11w36s3bgf?hl=fr";

const REVIEWS = [
  {
    name: "Adnen Abidi",
    text: "Une excellente expérience ! Service de location de voitures au top, avec un accueil chaleureux, une équipe professionnelle et très réactive. Les voitures sont propres, bien entretenues et conformes à la description. La réservation est simple, les prix sont raisonnables et tout se déroule dans les meilleures conditions.",
  },
  {
    name: "Wendy Verver",
    text: "Service impeccable. Réponse très rapide et ils font tout leur possible pour vous trouver la voiture idéale. Je recommande vivement. Nous louerons une voiture chez eux à nouveau très prochainement. Prestataire de premier ordre, 5 étoiles.",
  },
  {
    name: "Walon Walon",
    text: "Très bonne prise en charge à l'aéroport, avec une remise du véhicule simple et rapide. L'accueil a été agréable et les explications claires. Un service pratique et appréciable dès l'arrivée. Je recommande !",
  },
  {
    name: "Christelle Boutinot",
    text: "Équipe au top véhicules en très bon état. Vous pouvez leur faire confiance les yeux fermés. Je recommande à 100% !",
  },
  {
    name: "Sarah Mohamed",
    text: "Merci infiniment pour votre service impeccable et votre soutien. Ce n'est pas la première fois que je fais appel à Auto Minute et ce ne sera certainement pas la dernière ❤️",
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
          <SectionHeading eyebrow={tr("Avis Google", "Google reviews")} title={tr("L'expérience de nos clients", "What our customers say")} />
          <a
            href={GOOGLE_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-4 rounded-2xl border border-border bg-background/50 px-5 py-3 transition-colors hover:border-primary/40"
          >
            <span className="font-mono text-4xl font-bold">4,5</span>
            <span>
              <Stars />
              <span className="mt-1 block text-xs text-muted-foreground">17 {tr("avis sur Google", "reviews on Google")}</span>
            </span>
          </a>
        </div>
        <Carousel opts={{ align: "start", dragFree: true }} className="mt-10">
          <CarouselContent className="-ml-5 cursor-grab active:cursor-grabbing">
            {REVIEWS.map((r) => (
              <CarouselItem key={r.name} className="pl-5 sm:basis-1/2 lg:basis-1/3">
                <figure className="flex h-full flex-col rounded-3xl border border-border bg-surface p-6">
                  <Stars />
                  <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground select-none">“{r.text}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-gradient-primary font-display font-bold text-primary-foreground">
                      {r.name.charAt(0)}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{r.name}</span>
                      <span className="block text-xs text-muted-foreground">{tr("Avis vérifié Google", "Verified Google review")}</span>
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
