import { useEffect, useMemo, useState } from "react";
import { useAppState } from "@/context/state";
import { useI18n } from "@/context/i18n";
import type { Ambulance } from "@shared/api";
import { Button } from "@/components/ui/button";
import { Phone, Navigation, MapPin } from "lucide-react";

function haversineKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const sinDlat = Math.sin(dLat / 2);
  const sinDlon = Math.sin(dLon / 2);
  const h = sinDlat * sinDlat + Math.cos(lat1) * Math.cos(lat2) * sinDlon * sinDlon;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export default function AmbulancesPage() {
  const { state } = useAppState();
  const { t } = useI18n();
  const [userLoc, setUserLoc] = useState<{ lat: number; lon: number } | null>({ lat: 18.5204, lon: 73.8567 });
  const [selected, setSelected] = useState<Ambulance | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // noop
  }, []);

  const items = useMemo(() => {
    if (!state) return [] as (Ambulance & { distance: number })[];
    return state.ambulances
      .map((a) => ({ ...a, distance: userLoc ? haversineKm(a, userLoc) : Infinity }))
      .sort((a, b) => a.distance - b.distance);
  }, [state, userLoc]);

  const etaMin = useMemo(() => {
    if (!selected || !userLoc) return null;
    const km = haversineKm(selected, userLoc);
    const mins = Math.round((km / 35) * 60); // assume 35km/h city
    return `${mins} min`;
  }, [selected, userLoc]);

  function locate() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLoc({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => setUserLoc({ lat: 18.5204, lon: 73.8567 }),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 8000 },
    );
  }

  const totalAvailable = items.reduce((s, a) => s + a.available, 0);
  const totalUnits = items.reduce((s, a) => s + a.total, 0);

  const [error, setError] = useState<string | null>(null);

  function hasExistingAmbulanceBooking() {
    try{
      const existing = JSON.parse(localStorage.getItem('medconnect-bookings') || '[]');
      return existing.some((b:any)=>b.type==='ambulance');
    }catch(e){return false;}
  }
  const [hasAmbulance, setHasAmbulance] = useState<boolean>(hasExistingAmbulanceBooking());

  useEffect(()=>{
    function onStorage(ev: StorageEvent){
      if (ev.key === 'medconnect-bookings'){
        setHasAmbulance(hasExistingAmbulanceBooking());
      }
    }
    window.addEventListener('storage', onStorage);
    return ()=> window.removeEventListener('storage', onStorage);
  },[]);

  function handleSelect(a: Ambulance) {
    if (hasAmbulance) {
      setError('You already have an active ambulance booking.');
      return;
    }
    if (a.available <= 0) {
      setError('Selected ambulance has no available units.');
      return;
    }
    setError(null);
    setSelected(a);
    setSubmitted(false);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold">{t("nearestAmbulances")}</h2>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={locate} className="gap-2">
            <Navigation className="h-4 w-4" /> {t("useMyLocation")}
          </Button>
        </div>
      </div>

      <div className="card p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Available Ambulances</div>
            <div className="text-2xl font-semibold">{totalAvailable}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Total Units</div>
            <div className="text-2xl font-semibold">{totalUnits}</div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((a) => (
          <div key={a.id} className={`rounded-lg border p-4 bg-card/50 flex items-center justify-between gap-3 ${selected?.id === a.id ? "border-primary" : "border-border/60"}`}>
            <div>
              <div className="font-medium flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {a.name}</div>
              <div className="text-xs text-muted-foreground mt-1">{t("distance")}: {isFinite(a.distance) ? a.distance.toFixed(1) + " km" : "—"}</div>
              <div className="text-xs mt-1">{t("availability")}: <span className={a.available>0?"text-[#059669]":"text-[#ef4444]"}>{a.available}</span>/<span>{a.total}</span></div>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="secondary" className="gap-1">
                <a href={`tel:${a.phone}`}><Phone className="h-4 w-4"/> {t("call")}</a>
              </Button>
              <Button size="sm" onClick={() => handleSelect(a)} disabled={!!hasAmbulance}>
                {hasAmbulance ? "Ambulance booked" : t("requestAmbulance")}
              </Button>
            </div>
          </div>
        ))}
      </div>

      {selected && (
        <div className="mt-6 rounded-xl border border-primary/40 bg-card/40 p-4">
          <h3 className="font-semibold">{t("requestAmbulance")}: {selected.name}</h3>
          <div className="grid sm:grid-cols-3 gap-3 mt-3">
            <input className="px-3 py-2 rounded-md bg-background border" placeholder={t("name")} value={form.name} onChange={(e)=>setForm({...form, name:e.target.value})} />
            <input className="px-3 py-2 rounded-md bg-background border" placeholder={t("phone")} value={form.phone} onChange={(e)=>setForm({...form, phone:e.target.value})} />
            <input className="px-3 py-2 rounded-md bg-background border sm:col-span-1" placeholder={t("notes")} value={form.notes} onChange={(e)=>setForm({...form, notes:e.target.value})} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">{t("eta")}: {etaMin ?? "—"}</div>
            <Button onClick={async ()=>{
              // create booking and decrement availability via API
              try{
                const booking = {
                  id: 'bk-'+Date.now(),
                  type: 'ambulance',
                  ambulanceId: selected!.id,
                  ambulanceName: selected!.name,
                  name: form.name,
                  phone: form.phone,
                  notes: form.notes,
                  eta: etaMin,
                  createdAt: Date.now(),
                };

                // persist locally
                const existing = JSON.parse(localStorage.getItem('trackmybed-bookings')||'[]');
                existing.unshift(booking);
                localStorage.setItem('trackmybed-bookings', JSON.stringify(existing));

                // update local state that user has ambulance
                setHasAmbulance(true);

                // call server to decrement availability
                const newAvailable = Math.max(0, (selected!.available||0) - 1);
                await fetch('/api/state/update', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ type: 'ambulance', id: selected!.id, changes: { available: newAvailable } }) });

                setSubmitted(true);
              }catch(err){
                console.error(err);
              }
            }}>{t("submitRequest")}</Button>
          </div>
          {submitted && (
            <div className="mt-3 text-sm text-[#059669]">Request sent. Stay on this page; ambulance en route.</div>
          )}
        </div>
      )}
    </div>
  );
}
