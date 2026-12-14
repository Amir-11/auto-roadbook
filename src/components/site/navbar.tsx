import { useApp } from "./app-context";
import { Logo, Segmented, WhatsAppIcon } from "./bits";
import { WHATSAPP_NUMBER } from "@/lib/fleet";

export function Navbar() {
  const { lang, setLang, currency, setCurrency, tr } = useApp();
  const links = [
    { href: "#flotte", label: tr("Nos voitures", "Fleet") },
    { href: "#enchere", label: tr("Enchère", "Auction") },
    { href: "#services", label: tr("Services", "Services") },
    { href: "#avis", label: tr("Avis", "Reviews") },
    { href: "#couverture", label: tr("Couverture", "Coverage") },
  ];
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3 sm:px-6">
      <div className="glass mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 rounded-full pr-2 pl-4 shadow-card sm:pl-5">
        <a href="#top" aria-label="Auto Minutes" className="shrink-0">
          <Logo className="[&>span]:hidden sm:[&>span]:inline" />
        </a>
        <nav aria-label={tr("Navigation principale", "Main navigation")} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Segmented
            label={tr("Langue", "Language")}
            value={lang}
            onChange={setLang}
            options={[
              { value: "fr", label: "FR" },
              { value: "en", label: "EN" },
            ]}
          />
          <Segmented
            label={tr("Devise", "Currency")}
            value={currency}
            onChange={setCurrency}
            options={[
              { value: "TND", label: "DT" },
              { value: "EUR", label: "€" },
              { value: "USD", label: "$" },
            ]}
          />
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground transition-transform hover:scale-105"
          >
            <WhatsAppIcon className="size-5" />
          </a>
        </div>
      </div>
    </header>
  );
}
