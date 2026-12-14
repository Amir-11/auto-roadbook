import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { z } from "zod";
import { carById, placeById } from "./fleet";
import { ADDON_IDS, quote, type AddonId } from "./pricing";

const schema = z.object({
  source: z.enum(["reservation", "auction", "lld"]),
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(30)
    .regex(/^[+\d][\d\s().-]+$/),
  email: z.union([z.literal(""), z.email().max(200)]),
  message: z.string().trim().max(1500),
  carId: z.string().max(40),
  pickupLocation: z.string().max(40),
  dropoffLocation: z.string().max(40),
  pickupAt: z.string().max(40),
  returnAt: z.string().max(40),
  days: z.number().int().min(1).max(730),
  addons: z.array(z.string().max(40)).max(10),
  locale: z.enum(["fr", "en"]),
  trap: z.string().max(200),
});

export type BookingInput = z.infer<typeof schema>;

export const submitBookingRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const car = carById(data.carId);
    const pickup = placeById(data.pickupLocation);
    if (!pickup) return { ok: false as const };
    const dropoff = placeById(data.dropoffLocation);
    const addons = data.addons.filter((a): a is AddonId => (ADDON_IDS as string[]).includes(a));
    // Totals are recomputed here so a visitor cannot send their own price.
    const q = car && data.source === "reservation" ? quote(car.pricePerDay, data.days, addons) : null;

    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("booking_requests").insert({
      id,
      source: data.source,
      full_name: data.fullName,
      phone: data.phone,
      email: data.email || null,
      message: data.message || null,
      car_id: car?.id ?? null,
      car_name: car?.name ?? null,
      pickup_location: pickup.fr,
      dropoff_location: dropoff?.fr ?? null,
      pickup_at: data.pickupAt || null,
      return_at: data.returnAt || null,
      days: data.days,
      addons,
      total_tnd: q?.total ?? null,
      deposit_tnd: car?.deposit ?? null,
      locale: data.locale,
    });
    if (error) {
      console.error("booking_requests insert failed", error.message);
      return { ok: false as const };
    }
    if (data.trap) return { ok: true as const }; // a bot: stored, not emailed

    const kind = { reservation: "Réservation", auction: "Enchère inversée", lld: "Location longue durée" }[
      data.source
    ];
    const lines = [
      `Type : ${kind}`,
      `Nom : ${data.fullName}`,
      `Téléphone : ${data.phone}`,
      data.email ? `E-mail : ${data.email}` : null,
      car ? `Voiture : ${car.name}` : null,
      `Prise : ${pickup.fr}${data.pickupAt ? ` — ${data.pickupAt}` : ""}`,
      `Retour : ${(dropoff ?? pickup).fr}${data.returnAt ? ` — ${data.returnAt}` : ""}`,
      `Durée : ${data.days} jour(s)`,
      addons.length ? `Options : ${addons.join(", ")}` : null,
      q ? `Total estimé : ${q.total} DT` : null,
      car ? `Caution : ${car.deposit} DT` : null,
      data.message ? `\nMessage :\n${data.message}` : null,
    ].filter((l): l is string => l !== null);

    const result = await notifyOwner(
      {
        subject: "Nouvelle demande de réservation — Auto Minutes",
        text: lines.join("\n"),
        ...(data.email ? { replyTo: data.email } : {}),
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `booking-${id}` },
    );
    console.log("owner notification", JSON.stringify(result));
    return { ok: true as const };
  });
