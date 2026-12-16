import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useApp } from "./app-context";
import { Logo, Segmented, WhatsAppIcon } from "./bits";
import { WHATSAPP_NUMBER } from "@/lib/fleet";

export function Navbar() {
  const { lang, setLang, currency, setCurrency, tr } = useApp();
  const [open, setOpen] = useState(false);
  const currencyOptions = [
    { value: "TND" as const, label: "DT" },
    { value: "EUR" as const, label: "€" },
    { value: "USD" as const, label: "$" },
  ];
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
        <a href="#top" aria-label="Loca Auto" className="shrink-0">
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
          <div className="hidden sm:block">
            <Segmented label={tr("Devise", "Currency")} value={currency} onChange={setCurrency} options={currencyOptions} />
          </div>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground transition-transform hover:scale-105"
          >
            <WhatsAppIcon className="size-5" />
          </a>
          <button
            type="button"
            aria-label={open ? tr("Fermer le menu", "Close menu") : tr("Ouvrir le menu", "Open menu")}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background/60 lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav
          id="menu-mobile"
          aria-label={tr("Menu", "Menu")}
          className="glass mx-auto mt-2 max-w-7xl rounded-3xl p-2 shadow-card lg:hidden"
        >
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-base font-medium active:bg-accent/60"
            >
              {l.label}
            </a>
          ))}
          <div className="flex items-center justify-between border-t border-border px-4 pt-3 pb-2 sm:hidden">
            <span className="text-sm text-muted-foreground">{tr("Devise", "Currency")}</span>
            <Segmented label={tr("Devise", "Currency")} value={currency} onChange={setCurrency} options={currencyOptions} />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
