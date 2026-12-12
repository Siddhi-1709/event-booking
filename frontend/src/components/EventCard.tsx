import type { EventItem } from "../api/types";
import { categoryLabel } from "../lib/categories";
import { formatDateTime, formatPrice, hasStarted } from "../lib/format";

interface Props {
  event: EventItem;
  onBook(event: EventItem): void;
}

export default function EventCard({ event, onBook }: Props) {
  const started = hasStarted(event.dateTime);
  const soldOut = event.seatsAvailable === 0;
  const disabled = started || soldOut;
  const buttonLabel = started ? "Event started" : soldOut ? "Sold out" : "Book tickets";
  const seats = event.seatsAvailable;

  return (
    <article className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5 shadow-lg transition hover:border-indigo-400/40">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-indigo-500/15 px-2.5 py-1 text-xs font-semibold text-indigo-300">
          {categoryLabel(event.category)}
        </span>
        <span className="text-lg font-bold text-white">{formatPrice(event.price)}</span>
      </div>

      <h3 className="mt-3 text-xl font-semibold text-white">{event.name}</h3>
      <p className="mt-1 text-sm text-slate-400">{event.venue}</p>
      <p className="mt-1 text-sm text-slate-400">{formatDateTime(event.dateTime)}</p>

      <p className={`mt-3 text-sm font-medium ${soldOut ? "text-red-300" : "text-emerald-300"}`}>
        {soldOut ? "No seats left" : `${seats} seat${seats === 1 ? "" : "s"} left`}
      </p>

      <button
        onClick={() => onBook(event)}
        disabled={disabled}
        className="mt-5 rounded-lg bg-indigo-500 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400"
      >
        {buttonLabel}
      </button>
    </article>
  );
}