import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../api/endpoints";
import type { Booking, EventItem } from "../api/types";
import MyBookingsPage from "./MyBookingsPage";

vi.mock("../api/endpoints");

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

const booking: Booking = {
  id: "b1",
  userId: "u1",
  eventId: "e1",
  tickets: 2,
  totalPrice: 3000,
  status: "CONFIRMED",
  bookedAt: new Date().toISOString(),
  event,
};

function renderPage() {
  return render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("MyBookingsPage", () => {
  it("lists the user's bookings", async () => {
    vi.mocked(api.myBookings).mockResolvedValue([booking]);
    renderPage();

    expect(await screen.findByText("Rock Night")).toBeInTheDocument();
  });

  it("shows a friendly message when there are no bookings", async () => {
    vi.mocked(api.myBookings).mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText(/no bookings yet/i)).toBeInTheDocument();
  });

  it("asks for confirmation, cancels, and shows the booking as cancelled", async () => {
    vi.mocked(api.myBookings)
      .mockResolvedValueOnce([booking])
      .mockResolvedValueOnce([{ ...booking, status: "CANCELLED" }]);
    vi.mocked(api.cancelBooking).mockResolvedValue({ ...booking, status: "CANCELLED" });
    renderPage();

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /cancel booking/i }));
    const dialog = screen.getByRole("dialog");
    await ui.click(within(dialog).getByRole("button", { name: /yes, cancel/i }));

    expect(api.cancelBooking).toHaveBeenCalledWith("b1");
    expect(await screen.findByText("Cancelled")).toBeInTheDocument();
  });

  it("shows the server's message when cancelling fails", async () => {
    vi.mocked(api.myBookings).mockResolvedValue([booking]);
    vi.mocked(api.cancelBooking).mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: "This booking is already cancelled" } },
    });
    renderPage();

    const ui = userEvent.setup();
    await ui.click(await screen.findByRole("button", { name: /cancel booking/i }));
    const dialog = screen.getByRole("dialog");
    await ui.click(within(dialog).getByRole("button", { name: /yes, cancel/i }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "This booking is already cancelled",
    );
  });
});