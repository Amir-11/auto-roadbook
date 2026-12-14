import { useEffect, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "./app-context";
import { WhatsAppIcon } from "./bits";
import { submitBookingRequest } from "@/lib/booking.functions";
import { WHATSAPP_NUMBER, carById, placeById } from "@/lib/fleet";
import { quote } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function BookingDialog() {
  const app = useApp();
  const { tr, lang, money, booking, closeBooking, days } = app;
  const [done, setDone] = useState(false);
  const submit = useServerFn(submitBookingRequest);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (res) => {
      if (res.ok) setDone(true);
      else toast.error(tr("Envoi impossible. Réessayez ou écrivez-nous sur WhatsApp.", "Could not send. Try again or message us on WhatsApp."));
    },
    onError: () =>
      toast.error(tr("Vérifiez votre nom et votre numéro de téléphone.", "Please check your name and phone number.")),
  });

  useEffect(() => {
    if (booking) setDone(false);
  }, [booking]);

  const car = carById(booking?.carId);
  const pickup = placeById(app.pickup);
  const dropoff = app.differentDropoff ? placeById(app.dropoff) : pickup;
  const isReservation = booking?.source === "reservation";
  const q = car && isReservation ? quote(car.pricePerDay, days, app.addons) : null;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!booking || mutation.isPending) return;
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const note = [booking.note, get("message")].filter(Boolean).join("\n");
    mutation.mutate({
      data: {
        source: booking.source,
        fullName: get("fullName"),
        phone: get("phone"),
        email: get("email"),
        message: note,
        carId: booking.carId ?? "",
        pickupLocation: app.pickup,
        dropoffLocation: app.differentDropoff ? app.dropoff : app.pickup,
        pickupAt: app.range?.from ? app.formatDate(app.range.from, app.pickupTime) : "",
        returnAt: app.range?.to ? app.formatDate(app.range.to, app.returnTime) : "",
        days,
        addons: isReservation ? app.addons : [],
        locale: lang,
        trap: get("company"),
      },
    });
  }

  const title =
    booking?.source === "auction"
      ? tr("Lancer ma négociation", "Start my negotiation")
      : booking?.source === "lld"
        ? tr("Devis longue durée", "Long-term quote")
        : tr("Demande de réservation", "Booking request");

  return (
    <Dialog open={booking !== null} onOpenChange={(o) => (o ? undefined : closeBooking())}>
      <DialogContent className="max-h-[92vh] overflow-y-auto border-border bg-surface sm:max-w-lg">
        {done ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto size-14 text-success" />
            <DialogTitle className="mt-4 font-display text-2xl">{tr("Demande envoyée", "Request sent")}</DialogTitle>
            <DialogDescription className="mt-2">
              {tr("Nous avons bien reçu votre demande et vous recontactons au numéro indiqué.", "We have received your request and will contact you on the number you gave.")}
            </DialogDescription>
            <Button variant="hero" className="mt-6 h-11 rounded-xl px-8" onClick={closeBooking}>
              {tr("Fermer", "Close")}
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
              <DialogDescription>{tr("Laissez vos coordonnées, nous confirmons votre voiture.", "Leave your details and we confirm your car.")}</DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-border bg-background/50 p-4">
              {car ? <img src={car.image} alt="" width={160} height={90} className="h-16 w-auto object-contain" /> : <span />}
              <div className="min-w-0 text-sm">
                <p className="truncate font-display font-bold">{car?.name ?? title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {pickup ? pickup[lang] : ""}
                  {dropoff && dropoff.id !== pickup?.id ? ` → ${dropoff[lang]}` : ""}
                </p>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {app.formatDate(app.range?.from, app.pickupTime)} → {app.formatDate(app.range?.to, app.returnTime)}
                </p>
                {booking?.note ? <p className="mt-1 text-xs text-primary-glow">{booking.note}</p> : null}
                {q ? (
                  <p className="mt-1 font-mono">
                    <span className="text-gradient text-lg font-bold">{money(q.total)}</span>
                    <span className="text-xs text-muted-foreground">
                      {" "}
                      · {q.days} {tr("jours", "days")} · {tr("caution", "deposit")} {money(car?.deposit ?? 0)}
                    </span>
                  </p>
                ) : null}
              </div>
            </div>

            <form onSubmit={onSubmit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="bk-name">{tr("Nom complet", "Full name")}</Label>
                  <Input id="bk-name" name="fullName" required minLength={2} maxLength={120} autoComplete="name" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="bk-phone">{tr("Téléphone / WhatsApp", "Phone / WhatsApp")}</Label>
                  <Input id="bk-phone" name="phone" type="tel" required minLength={6} maxLength={30} pattern="[+0-9][0-9\s\(\)\.\-]+" autoComplete="tel" placeholder="+216 …" />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bk-email">{tr("E-mail (facultatif)", "E-mail (optional)")}</Label>
                <Input id="bk-email" name="email" type="email" maxLength={200} autoComplete="email" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bk-message">{tr("Numéro de vol ou message (facultatif)", "Flight number or message (optional)")}</Label>
                <Textarea id="bk-message" name="message" rows={3} maxLength={1200} />
              </div>
              <div className="hidden" aria-hidden="true">
                <label>
                  Company
                  <input name="company" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
              <Button type="submit" variant="hero" disabled={mutation.isPending} className="h-12 rounded-xl text-base">
                {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
                {tr("Envoyer ma demande", "Send my request")}
              </Button>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <WhatsAppIcon className="size-4 text-success" />
                {tr("Ou écrivez-nous sur WhatsApp", "Or message us on WhatsApp")}
              </a>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
