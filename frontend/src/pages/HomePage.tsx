import { useCallback, useEffect, useState, type FormEvent } from "react";
import { getErrorMessage } from "../api/client";
import * as api from "../api/endpoints";
import type { Booking, EventItem, SearchFilters } from "../api/types";
import BookingDialog from "../components/BookingDialog";
import EventCard from "../components/EventCard";
import TextField from "../components/TextField";
import { CATEGORIES } from "../lib/categories";

const EMPTY_FILTERS: SearchFilters = {
  name: "",
  venue: "",
  category: "",
  from: "",
  to: "",
  minPrice: "",
  maxPrice: "",
};

/** Date inputs give plain dates, so widen them to cover whole days. */
function toApiFilters(filters: SearchFilters): SearchFilters {
  return {
    ...filters,
    from: filters.from ? new Date(`${filters.from}T00:00:00`).toISOString() : "",
    to: filters.to ? new Date(`${filters.to}T23:59:59`).toISOString() : "",
  };
}

export default function HomePage() {
  const [draft, setDraft] = useState<SearchFilters>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<SearchFilters>(EMPTY_FILTERS);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (filters: SearchFilters) => {
    setLoading(true);
    setError(null);
    try {
      setEvents(await api.searchEvents(toApiFilters(filters)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(EMPTY_FILTERS);
  }, [load]);

  function update(field: keyof SearchFilters, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setApplied(draft);
    void load(draft);
  }

  function handleReset() {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    void load(EMPTY_FILTERS);
  }

  function handleBooked(booking: Booking) {
    const eventName = selected?.name ?? "the event";
    const plural = booking.tickets === 1 ? "" : "s";
    setSelected(null);
    setNotice(`Booked ${booking.tickets} ticket${plural} for ${eventName}`);
    void load(applied); // refresh so seat counts are up to date
  }

  const closeDialog = useCallback(() => setSelected(null), []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-white">Upcoming events</h1>
      <p className="mt-1 text-slate-400">Find something great and book your tickets.</p>

      <form
        onSubmit={handleSearch}
        className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <TextField label="Name" value={draft.name} onChange={(e) => update("name", e.target.value)} />
        <TextField label="Venue" value={draft.venue} onChange={(e) => update("venue", e.target.value)} />
        <div>
          <label htmlFor="filter-category" className="mb-1 block text-sm font-medium text-slate-300">
            Category
          </label>
          <select
            id="filter-category"
            value={draft.category}
            onChange={(e) => update("category", e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/40"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <TextField label="From" type="date" value={draft.from} onChange={(e) => update("from", e.target.value)} />
        <TextField label="To" type="date" value={draft.to} onChange={(e) => update("to", e.target.value)} />
        <TextField
          label="Min price"
          type="number"
          min={0}
          value={draft.minPrice}
          onChange={(e) => update("minPrice", e.target.value)}
        />
        <TextField
          label="Max price"
          type="number"
          min={0}
          value={draft.maxPrice}
          onChange={(e) => update("maxPrice", e.target.value)}
        />
        <div className="flex items-end gap-3">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white transition hover:bg-indigo-400"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-white/10 px-4 py-2 text-slate-200 transition hover:bg-white/10"
          >
            Reset
          </button>
        </div>
      </form>

      {notice && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between rounded-lg bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          <span>{notice}</span>
          <button onClick={() => setNotice(null)} aria-label="Dismiss" className="ml-4 text-emerald-200">
            ✕
          </button>
        </div>
      )}

      <section className="mt-8">
        {loading && <p className="text-slate-400">Loading events…</p>}
        {error && (
          <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}
        {!loading && !error && events.length === 0 && (
          <p className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-slate-400">
            No events found. Try changing your filters.
          </p>
        )}
        {!loading && events.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setSelected} />
            ))}
          </div>
        )}
      </section>

      {selected && <BookingDialog event={selected} onClose={closeDialog} onBooked={handleBooked} />}
    </div>
  );
}