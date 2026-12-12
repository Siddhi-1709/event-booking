import { useEffect, useId, useState, type FormEvent } from "react";
import { getErrorMessage } from "../api/client";
import type { Category, EventInput, EventItem } from "../api/types";
import { CATEGORIES } from "../lib/categories";
import { toLocalInputValue } from "../lib/format";
import TextField from "./TextField";

interface Props {
  event?: EventItem; // present when editing, absent when creating
  onSubmit(input: EventInput): Promise<void>;
  onClose(): void;
}

export default function EventFormDialog({ event, onSubmit, onClose }: Props) {
  const titleId = useId();
  const categoryId = useId();
  const editing = !!event;

  const [code, setCode] = useState(event?.code ?? "");
  const [name, setName] = useState(event?.name ?? "");
  const [venue, setVenue] = useState(event?.venue ?? "");
  const [category, setCategory] = useState<Category>(event?.category ?? "CONCERT");
  const [dateTime, setDateTime] = useState(event ? toLocalInputValue(event.dateTime) : "");
  const [price, setPrice] = useState(event ? String(event.price) : "");
  const [seats, setSeats] = useState(event ? String(event.seatsAvailable) : "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const when = new Date(dateTime);
    if (Number.isNaN(when.getTime())) {
      setError("Enter a valid date and time");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        code: code.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category,
        dateTime: when.toISOString(),
        price: Number(price),
        seatsAvailable: Number(seats),
      });
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl"
      >
        <h2 id={titleId} className="text-xl font-bold text-white">
          {editing ? "Edit event" : "New event"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}
          <TextField label="Event code" required value={code} onChange={(e) => setCode(e.target.value)} />
          <TextField label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
          <TextField label="Venue" required value={venue} onChange={(e) => setVenue(e.target.value)} />

          <div>
            <label htmlFor={categoryId} className="mb-1 block text-sm font-medium text-slate-300">
              Category
            </label>
            <select
              id={categoryId}
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <TextField
            label="Date and time"
            type="datetime-local"
            required
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Price"
              type="number"
              min={0}
              step="any"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <TextField
              label="Seats available"
              type="number"
              min={0}
              step={1}
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-white/10 px-4 py-2.5 font-medium text-slate-200 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-lg bg-indigo-500 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-60"
            >
              {submitting ? "Saving…" : editing ? "Save changes" : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}