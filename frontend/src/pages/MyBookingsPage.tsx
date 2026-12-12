import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/client";
import * as api from "../api/endpoints";
import type { Booking } from "../api/types";
import BookingCard from "../components/BookingCard";
import ConfirmDialog from "../components/ConfirmDialog";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setBookings(await api.myBookings());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const closeDialog = useCallback(() => setCancelling(null), []);

  async function confirmCancel() {
    if (!cancelling) return;
    await api.cancelBooking(cancelling.id);
    setCancelling(null);
    await load(); // refresh so the booking shows as cancelled
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-white">My bookings</h1>
      <p className="mt-1 text-slate-400">Everything you've booked, in one place.</p>

      <section className="mt-8">
        {loading && <p className="text-slate-400">Loading your bookings…</p>}
        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        {!loading && !error && bookings.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-slate-400">
            <p>No bookings yet.</p>
            <Link to="/" className="mt-2 inline-block font-medium text-indigo-300 hover:text-indigo-200">
              Browse upcoming events
            </Link>
          </div>
        )}
        {bookings.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bookings.map((booking) => (
              <BookingCard key={booking.id} booking={booking} onCancel={setCancelling} />
            ))}
          </div>
        )}
      </section>

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${cancelling.tickets} ticket${
            cancelling.tickets === 1 ? "" : "s"
          } for ${cancelling.event?.name ?? "this event"} will be released.`}
          confirmLabel="Yes, cancel"
          onConfirm={confirmCancel}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}