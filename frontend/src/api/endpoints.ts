import { api } from "./client";
import type { Booking, EventInput, EventItem, SearchFilters, User } from "./types";

export async function register(input: { name: string; email: string; password: string }) {
  const { data } = await api.post<{ user: User }>("/api/auth/register", input);
  return data.user;
}

export async function login(input: { email: string; password: string }) {
  const { data } = await api.post<{ token: string; user: User }>("/api/auth/login", input);
  return data;
}

export async function listEvents() {
  const { data } = await api.get<{ events: EventItem[] }>("/api/events");
  return data.events;
}

export async function searchEvents(filters: SearchFilters) {
  // Drop empty fields so the server only sees filters the user actually set
  const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  const { data } = await api.get<{ events: EventItem[] }>("/api/events/search", { params });
  return data.events;
}

export async function bookTickets(eventId: string, tickets: number) {
  const { data } = await api.post<{ booking: Booking }>(`/api/events/${eventId}/book`, { tickets });
  return data.booking;
}

export async function myBookings() {
  const { data } = await api.get<{ bookings: Booking[] }>("/api/bookings/me");
  return data.bookings;
}

export async function cancelBooking(bookingId: string) {
  const { data } = await api.post<{ booking: Booking }>(`/api/bookings/${bookingId}/cancel`);
  return data.booking;
}

export async function createEvent(input: EventInput) {
  const { data } = await api.post<{ event: EventItem }>("/api/events", input);
  return data.event;
}

export async function updateEvent(id: string, input: EventInput) {
  const { data } = await api.put<{ event: EventItem }>(`/api/events/${id}`, input);
  return data.event;
}

export async function deleteEvent(id: string) {
  await api.delete(`/api/events/${id}`);
}

export async function addSeats(id: string, seats: number) {
  const { data } = await api.post<{ event: EventItem }>(`/api/events/${id}/add-seats`, { seats });
  return data.event;
}