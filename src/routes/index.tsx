import { createFileRoute } from "@tanstack/react-router";
import { MotionConfig } from "motion/react";
import { Addons } from "@/components/site/addons";
import { AppProvider } from "@/components/site/app-context";
import { Auction } from "@/components/site/auction";
import { BookingDialog } from "@/components/site/booking-dialog";
import { Coverage } from "@/components/site/coverage";
import { Fleet } from "@/components/site/fleet";
import { Footer } from "@/components/site/footer";
import { Hero } from "@/components/site/hero";
import { Navbar } from "@/components/site/navbar";
import { Reviews } from "@/components/site/reviews";

const TITLE = "Auto Minutes Tunisie — Location de voiture, prix clairs en DT";
const DESCRIPTION =
  "Louez votre voiture en Tunisie : livraison gratuite aux aéroports de Tunis, Djerba, Enfidha et Monastir, prix clairs en dinars, enchère inversée entre agences et assistance 24h/24.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <Navbar />
        <main>
          <Hero />
          <Fleet />
          <Auction />
          <Addons />
          <Reviews />
          <Coverage />
        </main>
        <Footer />
        <BookingDialog />
      </AppProvider>
    </MotionConfig>
  );
}
