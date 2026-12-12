import { useEffect, useId, useState, type FormEvent } from "react";
import { getErrorMessage } from "../api/client";
import type { EventItem } from "../api/types";
import TextField from "./TextField";

interface Props {
  event: EventItem;
  onSubmit(seats: number): Promise<void>;
  onClose(): void;
}

export default function AddSeatsDialog({ event, onSubmit, onClose }: Props) {
  const titleId = useId();
  const [seats, setSeats] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const count = Number(seats);
  const valid = Number.isInteger(count) && count >= 1;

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
      await onSubmit(count);
    } catch (err) {
      setError(getErrorMessage(err));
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
          Add seats to {event.name}
        </h2>
        <p className="mt-1 text-sm text-slate-400">Currently {event.seatsAvailable} seats available.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}
          <TextField
            label="Seats to add"
            type="number"
            min={1}
            step={1}
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
          />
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
              Add seats
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}