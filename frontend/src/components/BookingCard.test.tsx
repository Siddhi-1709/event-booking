import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Booking, EventItem } from "../api/types";
import BookingCard from "./BookingCard";

const DAY_MS = 24 * 60 * 60 * 1000;

const event: EventItem = {
  id: "e1",
  code: "ROCK-001",
  name: "Rock Night",
  venue: "City Arena, Pune",
  category: "CONCERT",
  dateTime: new Date(Date.now() + 7 * DAY_MS).toISOString(),
  price: 1500,
  seatsAvailable: 10,
};

const confirmed: Booking = {
  id: "b1",
  userId: "u1",
  eventId: "e1",
  tickets: 2,
  totalPrice: 3000,
  status: "CONFIRMED",
  bookedAt: new Date().toISOString(),
  event,
};

describe("BookingCard", () => {
  it("shows the booking details", () => {
    render(<BookingCard booking={confirmed} onCancel={vi.fn()} />);

    expect(screen.getByText("Rock Night")).toBeInTheDocument();
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
  });

  it("offers Cancel on a confirmed booking for a future event", async () => {
    const onCancel = vi.fn();
    render(<BookingCard booking={confirmed} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole("button", { name: /cancel booking/i }));

    expect(onCancel).toHaveBeenCalledWith(confirmed);
  });

  it("hides Cancel on a booking that is already cancelled", () => {
    render(<BookingCard booking={{ ...confirmed, status: "CANCELLED" }} onCancel={vi.fn()} />);

    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it("hides Cancel once the event has started", () => {
    const started = { ...event, dateTime: new Date(Date.now() - DAY_MS).toISOString() };
    render(<BookingCard booking={{ ...confirmed, event: started }} onCancel={vi.fn()} />);

    expect(screen.queryByRole("button", { name: /cancel booking/i })).not.toBeInTheDocument();
  });
});