import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../api/endpoints";
import type { EventItem } from "../api/types";
import AdminPage from "./AdminPage";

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

describe("AdminPage", () => {
  it("lists events with management actions", async () => {
    vi.mocked(api.listEvents).mockResolvedValue([rock]);
    render(<AdminPage />);

    expect(await screen.findByText("Rock Night")).toBeInTheDocument();
    expect(screen.getByText("ROCK-001")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /edit rock night/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add seats to rock night/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /delete rock night/i })).toBeInTheDocument();
  });

  it("creates a new event", async () => {
    vi.mocked(api.listEvents).mockResolvedValue([]);
    vi.mocked(api.createEvent).mockResolvedValue(rock);
    render(<AdminPage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /new event/i }));
    const dialog = screen.getByRole("dialog");
    await ui.type(within(dialog).getByLabelText(/event code/i), "NEW-1");
    await ui.type(within(dialog).getByLabelText(/name/i), "Comedy Night");
    await ui.type(within(dialog).getByLabelText(/venue/i), "Town Hall, Pune");
    await ui.selectOptions(within(dialog).getByLabelText(/category/i), "THEATRE");
    fireEvent.change(within(dialog).getByLabelText(/date and time/i), {
      target: { value: "2027-03-01T19:00" },
    });
    await ui.type(within(dialog).getByLabelText(/price/i), "500");
    await ui.type(within(dialog).getByLabelText(/seats available/i), "50");
    await ui.click(within(dialog).getByRole("button", { name: /create event/i }));

    expect(api.createEvent).toHaveBeenCalledWith(
      expect.objectContaining({ code: "NEW-1", name: "Comedy Night", price: 500, seatsAvailable: 50 }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Event created");
  });

  it("edits an existing event", async () => {
    vi.mocked(api.listEvents).mockResolvedValue([rock]);
    vi.mocked(api.updateEvent).mockResolvedValue(rock);
    render(<AdminPage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /edit rock night/i }));
    const dialog = screen.getByRole("dialog");
    const name = within(dialog).getByLabelText(/name/i);
    await ui.clear(name);
    await ui.type(name, "Rock Night Reloaded");
    await ui.click(within(dialog).getByRole("button", { name: /save changes/i }));

    expect(api.updateEvent).toHaveBeenCalledWith(
      "e1",
      expect.objectContaining({ name: "Rock Night Reloaded", code: "ROCK-001" }),
    );
    expect(await screen.findByRole("status")).toHaveTextContent("Event updated");
  });

  it("deletes an event after confirmation", async () => {
    vi.mocked(api.listEvents).mockResolvedValueOnce([rock]).mockResolvedValueOnce([]);
    vi.mocked(api.deleteEvent).mockResolvedValue(undefined);
    render(<AdminPage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /delete rock night/i }));
    const dialog = screen.getByRole("dialog");
    await ui.click(within(dialog).getByRole("button", { name: /yes, delete/i }));

    expect(api.deleteEvent).toHaveBeenCalledWith("e1");
    expect(await screen.findByText(/no events yet/i)).toBeInTheDocument();
  });

  it("adds seats to an event", async () => {
    vi.mocked(api.listEvents).mockResolvedValue([rock]);
    vi.mocked(api.addSeats).mockResolvedValue({ ...rock, seatsAvailable: 35 });
    render(<AdminPage />);

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /add seats to rock night/i }));
    const dialog = screen.getByRole("dialog");
    await ui.type(within(dialog).getByLabelText(/seats to add/i), "25");
    await ui.click(within(dialog).getByRole("button", { name: /^add seats$/i }));

    expect(api.addSeats).toHaveBeenCalledWith("e1", 25);
    expect(await screen.findByRole("status")).toHaveTextContent("Added 25 seats to Rock Night");
  });
});