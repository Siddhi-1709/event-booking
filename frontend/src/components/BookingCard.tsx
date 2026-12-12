import type { Booking } from "../api/types";
import { formatDateTime, formatPrice, hasStarted } from "../lib/format";

interface Props {
  booking: Booking;
  onCancel(booking: Booking): void;
}

export default function BookingCard({ booking, onCancel }: Props) {
  const { event } = booking;
  const confirmed = booking.status === "CONFIRMED";
  const canCancel = confirmed && !!event && !hasStarted(event.dateTime);

  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{event?.name ?? "Event removed"}</h3>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            confirmed ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-500/20 text-slate-300"
          }`}
        >
          {confirmed ? "Confirmed" : "Cancelled"}
        </span>
      </div>

      {event && (
        <p className="mt-1 text-sm text-slate-400">
          {event.venue} · {formatDateTime(event.dateTime)}
        </p>
      )}

      <p className="mt-3 text-sm text-slate-300">
        {booking.tickets} ticket{booking.tickets === 1 ? "" : "s"} ·{" "}
        <span className="font-semibold text-white">{formatPrice(booking.totalPrice)}</span>
      </p>
      <p className="mt-1 text-xs text-slate-500">Booked on {formatDateTime(booking.bookedAt)}</p>

      {canCancel && (
        <button
          onClick={() => onCancel(booking)}
          className="mt-4 rounded-lg border border-red-400/40 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/10"
        >
          Cancel booking
        </button>
      )}
    </article>
  );
}