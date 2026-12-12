export type Role = "USER" | "ADMIN";
export type Category = "CONCERT" | "CONFERENCE" | "SPORTS" | "THEATRE";
export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  price: number;
  seatsAvailable: number;
}

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  event?: EventItem;
}

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: Category | "";
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}