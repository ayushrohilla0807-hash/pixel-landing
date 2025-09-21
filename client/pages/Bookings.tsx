import { useEffect, useState } from "react";
import { useI18n } from "@/context/i18n";
import { Button } from "@/components/ui/button";

export default function BookingsPage() {
  const { t } = useI18n();
  const [bookings, setBookings] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    const items = JSON.parse(localStorage.getItem('trackmybed-bookings') || '[]');
    setBookings(items);
    const appts = JSON.parse(localStorage.getItem('trackmybed-appointments') || '[]');
    setAppointments(appts);
  }, []);

  async function cancel(b: any) {
    // optimistic local remove
    const next = bookings.filter((x) => x.id !== b.id);
    setBookings(next);
    localStorage.setItem('trackmybed-bookings', JSON.stringify(next));

    // increment availability on server
    try{
      const res = await fetch('/api/state');
      if (res.ok) {
        const state = await res.json();
        const amb = state.ambulances.find((x:any)=>x.id===b.ambulanceId);
        if (amb) {
          const newAvail = Math.min(amb.total, (amb.available||0) + 1);
          await fetch('/api/state/update', { method: 'POST', headers: { 'Content-Type':'application/json' }, body: JSON.stringify({ type: 'ambulance', id: b.ambulanceId, changes: { available: newAvail } }) });
        }
      }
    }catch(e){
      console.error(e);
    }
  }

  async function cancelAppointment(a: any) {
    const next = appointments.filter((x)=>x.id!==a.id);
    setAppointments(next);
    localStorage.setItem('trackmybed-appointments', JSON.stringify(next));
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
      <h2 className="text-xl font-semibold mb-3">Your Bookings</h2>

      <section className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Ambulance Requests</h3>
        {bookings.length === 0 ? (
          <div className="card p-6 text-muted-foreground">You have no ambulance bookings. Request an ambulance to create one.</div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-lg border p-4 bg-card/50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium">{b.ambulanceName} • {b.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{b.phone}</div>
                  <div className="text-xs text-muted-foreground mt-1">ETA: {b.eta ?? '—'}</div>
                  <div className="text-xs text-muted-foreground mt-1">Created: {new Date(b.createdAt).toLocaleString()}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => navigator.vibrate?.(50)}>Contact</Button>
                  <Button size="sm" variant="destructive" onClick={() => cancel(b)}>Cancel</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h3 className="text-lg font-semibold mb-2">Doctor Appointments</h3>
        {appointments.length === 0 ? (
          <div className="card p-6 text-muted-foreground">You have no appointments. Book a doctor to create one.</div>
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a.id} className="rounded-lg border p-4 bg-card/50 flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium">{a.doctorName} • {a.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{a.hospital}</div>
                  <div className="text-xs text-muted-foreground mt-1">When: {new Date(a.datetime).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground mt-1">Paid: ₹{a.amountPaid}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => navigator.vibrate?.(50)}>Contact</Button>
                  <Button size="sm" variant="destructive" onClick={() => cancelAppointment(a)}>Cancel</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
