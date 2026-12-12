import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { EventItem } from "../api/types";
import EventFormDialog from "./EventFormDialog";

const localDateTime = "2027-01-15T18:30";

const existing: EventItem = {
  id: "e1",
  code: "ROCK-001",
  name: "Rock Night",
  venue: "City Arena, Pune",
  category: "CONCERT",
  dateTime: new Date(localDateTime).toISOString(),
  price: 1500,
  seatsAvailable: 100,
};

async function fillValidForm() {
  const ui = userEvent.setup();
  await ui.type(screen.getByLabelText(/event code/i), "ROCK-001");
  await ui.type(screen.getByLabelText(/name/i), "Rock Night");
  await ui.type(screen.getByLabelText(/venue/i), "City Arena, Pune");
  await ui.selectOptions(screen.getByLabelText(/category/i), "CONCERT");
  fireEvent.change(screen.getByLabelText(/date and time/i), { target: { value: localDateTime } });
  await ui.type(screen.getByLabelText(/price/i), "1500");
  await ui.type(screen.getByLabelText(/seats available/i), "100");
  return ui;
}

describe("EventFormDialog", () => {
  it("submits the entered values as an event", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EventFormDialog onSubmit={onSubmit} onClose={vi.fn()} />);

    const ui = await fillValidForm();
    await ui.click(screen.getByRole("button", { name: /create event/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      code: "ROCK-001",
      name: "Rock Night",
      venue: "City Arena, Pune",
      category: "CONCERT",
      dateTime: new Date(localDateTime).toISOString(),
      price: 1500,
      seatsAvailable: 100,
    });
  });

  it("shows the server's message when saving fails", async () => {
    const onSubmit = vi.fn().mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: 'Event code "ROCK-001" already exists' } },
    });
    render(<EventFormDialog onSubmit={onSubmit} onClose={vi.fn()} />);

    const ui = await fillValidForm();
    await ui.click(screen.getByRole("button", { name: /create event/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent('Event code "ROCK-001" already exists');
  });

  it("pre-fills the form when editing an existing event", () => {
    render(<EventFormDialog event={existing} onSubmit={vi.fn()} onClose={vi.fn()} />);

    expect(screen.getByLabelText(/event code/i)).toHaveValue("ROCK-001");
    expect(screen.getByLabelText(/name/i)).toHaveValue("Rock Night");
    expect(screen.getByLabelText(/date and time/i)).toHaveValue(localDateTime);
    expect(screen.getByLabelText(/price/i)).toHaveValue(1500);
    expect(screen.getByRole("button", { name: /save changes/i })).toBeInTheDocument();
  });
});