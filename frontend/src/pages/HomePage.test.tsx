import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../api/endpoints";
import type { EventItem } from "../api/types";
import HomePage from "./HomePage";

vi.mock("../api/endpoints");

const DAY_MS = 24 * 60 * 60 * 1000;

const rock: EventItem = {
  id: "e1",
  code: "ROCK-001",
  name: "Rock Night",
  venue: "City Arena, Pune",
  category: "CONCERT",
  dateTime: new Date(Date.now() + 7 * DAY_MS).toISOString(),
  price: 1500,
  seatsAvailable: 10,
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("HomePage", () => {
  it("lists upcoming events from the API", async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([rock]);
    render(<HomePage />);

    expect(await screen.findByText("Rock Night")).toBeInTheDocument();
  });

  it("shows a friendly message when nothing matches", async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([]);
    render(<HomePage />);

    expect(await screen.findByText(/no events found/i)).toBeInTheDocument();
  });

  it("searches with the filters the user entered", async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([rock]);
    render(<HomePage />);
    await screen.findByText("Rock Night");

    const ui = userEvent.setup();
    await ui.type(screen.getByLabelText(/name/i), "rock");
    await ui.selectOptions(screen.getByLabelText(/category/i), "CONCERT");
    await ui.click(screen.getByRole("button", { name: /search/i }));

    expect(api.searchEvents).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: "rock", category: "CONCERT" }),
    );
  });

  it("books the chosen number of tickets and confirms it", async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([rock]);
    vi.mocked(api.bookTickets).mockResolvedValue({
      id: "b1",
      userId: "u1",
      eventId: "e1",
      tickets: 3,
      totalPrice: 4500,
      status: "CONFIRMED",
      bookedAt: new Date().toISOString(),
    });
    render(<HomePage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /book tickets/i }));
    const dialog = screen.getByRole("dialog");
    const input = within(dialog).getByLabelText(/number of tickets/i);
    await ui.clear(input);
    await ui.type(input, "3");
    await ui.click(within(dialog).getByRole("button", { name: /confirm booking/i }));

    expect(api.bookTickets).toHaveBeenCalledWith("e1", 3);
    expect(await screen.findByRole("status")).toHaveTextContent("Booked 3 tickets for Rock Night");
  });

  it("shows the server's message when booking fails", async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([rock]);
    vi.mocked(api.bookTickets).mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: "Not enough seats available for this booking" } },
    });
    render(<HomePage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /book tickets/i }));
    const dialog = screen.getByRole("dialog");
    await ui.click(within(dialog).getByRole("button", { name: /confirm booking/i }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Not enough seats available for this booking",
    );
  });

  it("does not let the user ask for more tickets than there are seats", async () => {
    vi.mocked(api.searchEvents).mockResolvedValue([rock]);
    render(<HomePage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /book tickets/i }));
    const dialog = screen.getByRole("dialog");
    const input = within(dialog).getByLabelText(/number of tickets/i);
    await ui.clear(input);
    await ui.type(input, "11");

    expect(within(dialog).getByRole("button", { name: /confirm booking/i })).toBeDisabled();
  });
});