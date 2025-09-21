import { useI18n } from "@/context/i18n";
import { useAppState } from "@/context/state";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { t } = useI18n();
  const { state, update } = useAppState();

  if (!state) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
      <h2 className="text-xl font-semibold mb-4">{t("dashboard")}</h2>

      <section className="rounded-xl border bg-card/40 p-4 mb-6">
        <h3 className="font-semibold mb-3">{t("fleet")}</h3>
        <div className="space-y-3">
          {state.ambulances.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{a.name}</div>
                <div className="text-xs text-muted-foreground">{t("availability")}: {a.available}/{a.total}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={()=> update({ type:'ambulance', id:a.id, changes:{ available: Math.max(0, a.available-1) } })}>-</Button>
                <Button size="sm" onClick={()=> update({ type:'ambulance', id:a.id, changes:{ available: Math.min(a.total, a.available+1) } })}>+</Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card/40 p-4">
        <h3 className="font-semibold mb-3">{t("doctors")}</h3>
        <div className="space-y-3">
          {state.doctors.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3">
              <div>
                <div className="font-medium">{d.name} · {d.specialization}</div>
                <div className="text-xs text-muted-foreground">{d.hospital}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" variant={d.onDuty?"secondary":"default"} onClick={()=> update({ type:'doctor', id:d.id, changes:{ onDuty: !d.onDuty } })}>
                  {d.onDuty ? t("onDuty") : t("offDuty")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
