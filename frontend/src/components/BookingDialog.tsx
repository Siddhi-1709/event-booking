import { useEffect, useId, useState, type FormEvent } from "react";
import { getErrorMessage } from "../api/client";
import * as api from "../api/endpoints";
import type { Booking, EventItem } from "../api/types";
import { formatDateTime, formatPrice } from "../lib/format";
import TextField from "./TextField";

interface Props {
  event: EventItem;
  onClose(): void;
  onBooked(booking: Booking): void;
}

export default function BookingDialog({ event, onClose, onBooked }: Props) {
  const titleId = useId();
  const [tickets, setTickets] = useState("1");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const count = Number(tickets);
  const valid = Number.isInteger(count) && count >= 1 && count <= event.seatsAvailable;

  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setError(null);
    setSubmitting(true);
    try {
      const booking = await api.bookTickets(event.id, count);
      onBooked(booking);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl"
      >
        <h2 id={titleId} className="text-xl font-bold text-white">
          Book {event.name}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {event.venue} · {formatDateTime(event.dateTime)}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}
          <TextField
            label="Number of tickets"
            type="number"
            min={1}
            max={event.seatsAvailable}
            step={1}
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
          />
          {!valid && (
            <p className="text-sm text-amber-300">
              Enter a whole number between 1 and {event.seatsAvailable}.
            </p>
          )}
          <p className="text-sm text-slate-300">
            Total:{" "}
            <span className="font-semibold text-white">
              {valid ? formatPrice(event.price * count) : "—"}
            </span>
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-white/10 px-4 py-2.5 font-medium text-slate-200 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!valid || submitting}
              className="flex-1 rounded-lg bg-indigo-500 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Booking…" : "Confirm booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}