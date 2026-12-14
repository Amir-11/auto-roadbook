import { useApp } from "./app-context";
import { Logo } from "./bits";
import { PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/lib/fleet";

export function Footer() {
  const { tr } = useApp();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            {tr(
              "Location de voitures en Tunisie : tarifs clairs, véhicules récents, livraison aux aéroports et assistance 7j/7.",
              "Car rental in Tunisia: clear rates, recent cars, airport delivery and 7-day assistance.",
            )}
          </p>
        </div>
        <nav aria-label={tr("Pied de page", "Footer")} className="flex flex-col gap-2 text-sm text-muted-foreground">
          <a href="#flotte" className="hover:text-foreground">{tr("Nos voitures", "Fleet")}</a>
          <a href="#enchere" className="hover:text-foreground">{tr("Enchère inversée", "Reverse auction")}</a>
          <a href="#services" className="hover:text-foreground">{tr("Services", "Services")}</a>
          <a href="#couverture" className="hover:text-foreground">{tr("Couverture", "Coverage")}</a>
        </nav>
        <div className="text-sm">
          <p className="text-muted-foreground">{tr("Contact", "Contact")}</p>
          <a href={`tel:+${WHATSAPP_NUMBER}`} className="mt-2 block font-mono text-lg font-bold hover:text-primary-glow">
            {PHONE_DISPLAY}
          </a>
          <p className="mt-2 text-xs text-muted-foreground">
            {tr("Prix en € et $ donnés à titre indicatif ; le paiement se fait en dinars.", "€ and $ prices are indicative; payment is made in dinars.")}
          </p>
        </div>
      </div>
      <p className="border-t border-border py-5 text-center text-xs text-muted-foreground">© Auto Minutes Tunisie</p>
    </footer>
  );
}
