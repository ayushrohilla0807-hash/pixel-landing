import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/context/i18n";
import { Ambulance, Stethoscope } from "lucide-react";

export default function Index() {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-background/50">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-destructive/10 blur-3xl" />
      </div>
      <div className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
        <div className="text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {t("appName")}
          </h1>
          <p className="mt-3 sm:mt-4 text-muted-foreground max-w-2xl mx-auto">
            {t("tagline")}
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link to="/ambulances">
                <Ambulance className="h-5 w-5" /> {t("nearestAmbulances")}
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="gap-2">
              <Link to="/doctors">
                <Stethoscope className="h-5 w-5" /> {t("nearbyDoctors")}
              </Link>
            </Button>
          </div>
        </div>
        <div className="mt-12 grid sm:grid-cols-2 gap-6">
          <Card title="Live Availability" desc="Real-time ambulance fleet and doctor duty status, always up to date." />
          <Card title="One-tap Actions" desc="Call or get directions instantly. Mobile-first and blazing fast." />
        </div>
      </div>
    </section>
  );
}

function Card({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-border/50 bg-card/30 p-6 backdrop-blur">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-2">{desc}</p>
    </div>
  );
}
