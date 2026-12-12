import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../api/client";
import * as api from "../api/endpoints";
import type { EventInput, EventItem } from "../api/types";
import AddSeatsDialog from "../components/AddSeatsDialog";
import ConfirmDialog from "../components/ConfirmDialog";
import EventFormDialog from "../components/EventFormDialog";
import { categoryLabel } from "../lib/categories";
import { formatDateTime, formatPrice } from "../lib/format";

const actionButton =
  "rounded-lg border border-white/10 px-3 py-1.5 text-sm text-slate-200 transition hover:bg-white/10";

export default function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // "new" opens the create form; an event opens the edit form
  const [formTarget, setFormTarget] = useState<EventItem | "new" | null>(null);
  const [seatsTarget, setSeatsTarget] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setEvents(await api.listEvents());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const closeForm = useCallback(() => setFormTarget(null), []);
  const closeSeats = useCallback(() => setSeatsTarget(null), []);
  const closeDelete = useCallback(() => setDeleteTarget(null), []);

  async function saveEvent(input: EventInput) {
    if (formTarget === "new") {
      await api.createEvent(input);
      setNotice("Event created");
    } else if (formTarget) {
      await api.updateEvent(formTarget.id, input);
      setNotice("Event updated");
    }
    setFormTarget(null);
    await load();
  }

  async function addSeats(seats: number) {
    if (!seatsTarget) return;
    await api.addSeats(seatsTarget.id, seats);
    setNotice(`Added ${seats} seat${seats === 1 ? "" : "s"} to ${seatsTarget.name}`);
    setSeatsTarget(null);
    await load();
  }

  async function removeEvent() {
    if (!deleteTarget) return;
    await api.deleteEvent(deleteTarget.id);
    setNotice("Event deleted");
    setDeleteTarget(null);
    await load();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-white">Manage events</h1>
          <p className="mt-1 text-slate-400">Create, update and remove upcoming events.</p>
        </div>
        <button
          onClick={() => setFormTarget("new")}
          className="rounded-lg bg-indigo-500 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-400"
        >
          New event
        </button>
      </div>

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
            No events yet. Create the first one.
          </p>
        )}
        {events.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-white/5 text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Event</th>
                  <th className="px-4 py-3 font-medium">When</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Seats</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {events.map((event) => (
                  <tr key={event.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{event.name}</p>
                      <p className="text-xs text-slate-400">
                        <span>{event.code}</span> · {categoryLabel(event.category)} · {event.venue}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-300">{formatDateTime(event.dateTime)}</td>
                    <td className="px-4 py-3 text-slate-300">{formatPrice(event.price)}</td>
                    <td className="px-4 py-3 text-slate-300">{event.seatsAvailable}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          aria-label={`Edit ${event.name}`}
                          onClick={() => setFormTarget(event)}
                          className={actionButton}
                        >
                          Edit
                        </button>
                        <button
                          aria-label={`Add seats to ${event.name}`}
                          onClick={() => setSeatsTarget(event)}
                          className={actionButton}
                        >
                          Add seats
                        </button>
                        <button
                          aria-label={`Delete ${event.name}`}
                          onClick={() => setDeleteTarget(event)}
                          className="rounded-lg border border-red-400/40 px-3 py-1.5 text-sm text-red-300 transition hover:bg-red-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formTarget && (
        <EventFormDialog
          event={formTarget === "new" ? undefined : formTarget}
          onSubmit={saveEvent}
          onClose={closeForm}
        />
      )}
      {seatsTarget && <AddSeatsDialog event={seatsTarget} onSubmit={addSeats} onClose={closeSeats} />}
      {deleteTarget && (
        <ConfirmDialog
          title="Delete this event?"
          message={`"${deleteTarget.name}" and all bookings made for it will be permanently removed.`}
          confirmLabel="Yes, delete"
          onConfirm={removeEvent}
          onClose={closeDelete}
        />
      )}
    </div>
  );
}