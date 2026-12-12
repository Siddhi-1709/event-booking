import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth/AuthProvider";
import * as api from "../api/endpoints";
import RegisterPage from "./RegisterPage";

vi.mock("../api/endpoints");

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
});

describe("RegisterPage", () => {
  it("shows the server's error when the email is already registered", async () => {
    vi.mocked(api.register).mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: "Email is already registered" } },
    });
    render(
      <MemoryRouter initialEntries={["/register"]}>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    const ui = userEvent.setup();
    await ui.type(screen.getByLabelText(/name/i), "Siddhi");
    await ui.type(screen.getByLabelText(/email/i), "siddhi@test.com");
    await ui.type(screen.getByLabelText(/password/i), "secret123");
    await ui.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email is already registered");
  });
});