import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { EventItem } from "../api/types";
import EventCard from "./EventCard";

const DAY_MS = 24 * 60 * 60 * 1000;

const openEvent: EventItem = {
  id: "e1",
  code: "ROCK-001",
  name: "Rock Night",
  venue: "City Arena, Pune",
  category: "CONCERT",
  dateTime: new Date(Date.now() + 7 * DAY_MS).toISOString(),
  price: 1500,
  seatsAvailable: 10,
};

describe("EventCard", () => {
  it("shows the event details", () => {
    render(<EventCard event={openEvent} onBook={vi.fn()} />);

    expect(screen.getByText("Rock Night")).toBeInTheDocument();
    expect(screen.getByText("City Arena, Pune")).toBeInTheDocument();
    expect(screen.getByText(/10 seats left/i)).toBeInTheDocument();
  });

  it("lets the user book an open event", async () => {
    const onBook = vi.fn();
    render(<EventCard event={openEvent} onBook={onBook} />);

    const button = screen.getByRole("button", { name: /book tickets/i });
    expect(button).toBeEnabled();
    await userEvent.click(button);

    expect(onBook).toHaveBeenCalledWith(openEvent);
  });

  it("disables booking when the event is sold out", () => {
    render(<EventCard event={{ ...openEvent, seatsAvailable: 0 }} onBook={vi.fn()} />);

    expect(screen.getByRole("button", { name: /sold out/i })).toBeDisabled();
  });

  it("disables booking when the event has already started", () => {
    const started = { ...openEvent, dateTime: new Date(Date.now() - DAY_MS).toISOString() };
    render(<EventCard event={started} onBook={vi.fn()} />);

    expect(screen.getByRole("button", { name: /event started/i })).toBeDisabled();
  });
});