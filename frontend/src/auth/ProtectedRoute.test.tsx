import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "./AuthProvider";
import ProtectedRoute from "./ProtectedRoute";

function signIn(role: "USER" | "ADMIN") {
  localStorage.setItem(
    "auth",
    JSON.stringify({
      token: "t",
      user: { id: "u1", name: "Siddhi", email: "s@test.com", role },
    }),
  );
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/" element={<p>Home page</p>} />
          <Route
            path="/secret"
            element={
              <ProtectedRoute>
                <p>Secret page</p>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <p>Admin page</p>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => localStorage.clear());

describe("ProtectedRoute", () => {
  it("redirects a logged-out visitor to the login page", () => {
    renderAt("/secret");
    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("shows the page to a logged-in user", () => {
    signIn("USER");
    renderAt("/secret");
    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });

  it("sends a non-admin away from admin-only pages", () => {
    signIn("USER");
    renderAt("/admin");
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });

  it("lets an admin into admin-only pages", () => {
    signIn("ADMIN");
    renderAt("/admin");
    expect(screen.getByText("Admin page")).toBeInTheDocument();
  });
});