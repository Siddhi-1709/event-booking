import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth/AuthProvider";
import * as api from "../api/endpoints";
import LoginPage from "./LoginPage";

vi.mock("../api/endpoints");

const user = { id: "u1", name: "Siddhi", email: "siddhi@test.com", role: "USER" as const };

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

async function submitCredentials() {
  const ui = userEvent.setup();
  await ui.type(screen.getByLabelText(/email/i), "siddhi@test.com");
  await ui.type(screen.getByLabelText(/password/i), "secret123");
  await ui.click(screen.getByRole("button", { name: /log in/i }));
}

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
});

describe("LoginPage", () => {
  it("submits the entered credentials and stores the session", async () => {
    vi.mocked(api.login).mockResolvedValue({ token: "jwt-token", user });
    renderPage();

    await submitCredentials();

    expect(api.login).toHaveBeenCalledWith({ email: "siddhi@test.com", password: "secret123" });
    await waitFor(() => expect(localStorage.getItem("auth")).toContain("jwt-token"));
  });

  it("shows the server's error message when login fails", async () => {
    vi.mocked(api.login).mockRejectedValue({
      isAxiosError: true,
      response: { data: { error: "Invalid email or password" } },
    });
    renderPage();

    await submitCredentials();

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
    expect(localStorage.getItem("auth")).toBeNull();
  });
});