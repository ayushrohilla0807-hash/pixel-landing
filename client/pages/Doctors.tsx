import { useMemo, useState } from "react";
import { useAppState } from "@/context/state";
import { useI18n } from "@/context/i18n";
import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";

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

export default function DoctorsPage() {
  const { state } = useAppState();
  const { t } = useI18n();
  const [userLoc] = useState<{ lat: number; lon: number } | null>({ lat: 18.5204, lon: 73.8567 });

  const items = useMemo(() => {
    if (!state || !userLoc) return [] as any[];
    return state.doctors
      .map((d) => ({ ...d, distance: userLoc ? haversineKm(d, userLoc) : Infinity }))
      .sort((a, b) => a.distance - b.distance);
  }, [state, userLoc]);

  const totalOnDuty = items.filter((d) => d.onDuty).length;
  const [openBooking, setOpenBooking] = useState<string | null>(null);
  const [apptForm, setApptForm] = useState<{ name: string; phone: string; datetime: string; amount: number }>({ name: "", phone: "", datetime: "", amount: 200 });
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleBook(d: any) {
    setMessage(null);
    if (apptForm.amount < 200) {
      setMessage('Advance payment must be at least ₹200');
      return;
    }
    setPaying(true);
    try{
      // mock payment delay
      await new Promise((r)=>setTimeout(r, 900));
      const appt = {
        id: 'ap-'+Date.now(),
        doctorId: d.id,
        doctorName: d.name,
        specialization: d.specialization,
        hospital: d.hospital,
        name: apptForm.name,
        phone: apptForm.phone,
        datetime: apptForm.datetime || new Date().toISOString(),
        amountPaid: apptForm.amount,
        createdAt: Date.now(),
      };
      const existing = JSON.parse(localStorage.getItem('trackmybed-appointments')||'[]');
      existing.unshift(appt);
      localStorage.setItem('trackmybed-appointments', JSON.stringify(existing));
      setOpenBooking(null);
      setApptForm({ name: '', phone: '', datetime: '', amount: 200 });
      setMessage('Appointment booked successfully');
    }catch(e){
      console.error(e);
      setMessage('Payment failed');
    }finally{setPaying(false);}
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      <h2 className="text-xl font-semibold mb-3">{t("doctors")}</h2>

      <div className="card p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-muted-foreground">Doctors on duty</div>
            <div className="text-2xl font-semibold">{totalOnDuty}</div>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Total Doctors</div>
            <div className="text-2xl font-semibold">{items.length}</div>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {items.map((d) => (
          <div key={d.id} className="rounded-lg border p-4 bg-card/50">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium">{d.name} · {d.specialization}</div>
                <div className="text-xs text-muted-foreground mt-1">{d.hospital}</div>
                <div className="text-xs text-muted-foreground mt-1">{t("distance")}: {isFinite(d.distance) ? d.distance.toFixed(1) + " km" : "—"}</div>
                <div className="text-xs mt-1">{d.onDuty ? t("onDuty") : t("offDuty")}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="secondary" className="gap-1">
                  <a href={`tel:${d.phone}`}><Phone className="h-4 w-4"/> {t("call")}</a>
                </Button>
                <Button asChild size="sm" className="gap-1">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lon}`} target="_blank" rel="noreferrer">
                    {t("directions")}
                  </a>
                </Button>
                <Button size="sm" onClick={()=> setOpenBooking(openBooking===d.id?null:d.id)}>Book Appointment</Button>
              </div>
            </div>

            {openBooking===d.id && (
              <div className="mt-3 border-t pt-3">
                <div className="grid sm:grid-cols-2 gap-2">
                  <input placeholder="Your name" className="px-3 py-2 rounded-md bg-background border" value={apptForm.name} onChange={(e)=>setApptForm({...apptForm, name: e.target.value})} />
                  <input placeholder="Phone" className="px-3 py-2 rounded-md bg-background border" value={apptForm.phone} onChange={(e)=>setApptForm({...apptForm, phone: e.target.value})} />
                  <input type="datetime-local" className="px-3 py-2 rounded-md bg-background border" value={apptForm.datetime} onChange={(e)=>setApptForm({...apptForm, datetime: e.target.value})} />
                  <input type="number" min={200} className="px-3 py-2 rounded-md bg-background border" value={apptForm.amount} onChange={(e)=>setApptForm({...apptForm, amount: Number(e.target.value)})} />
                </div>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={()=> setOpenBooking(null)}>Cancel</Button>
                  <Button size="sm" onClick={()=> handleBook(d)} disabled={paying}>{paying? 'Processing...':'Pay & Book'}</Button>
                </div>
                {message && <div className="mt-2 text-sm text-muted-foreground">{message}</div>}
              </div>
            )}

          </div>
        ))}
      </div>
    </div>
  );
}
