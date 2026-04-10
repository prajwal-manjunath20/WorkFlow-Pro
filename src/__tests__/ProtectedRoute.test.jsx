import { MemoryRouter, Route, Routes } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import ProtectedRoute from "../routes/ProtectedRoute";

jest.mock("../context/AuthContext", () => ({
  useAuth: jest.fn()
}));

const { useAuth } = jest.requireMock("../context/AuthContext");

describe("ProtectedRoute", () => {
  it("redirects guests to the login page", () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      currentUser: null
    });

    render(
      <MemoryRouter initialEntries={["/reports"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<div>Login page</div>} />
          <Route path="/reports" element={<ProtectedRoute><div>Reports</div></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("renders protected content for allowed roles", () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      currentUser: { role: "Admin" }
    });

    render(
      <MemoryRouter initialEntries={["/reports"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<div>Home</div>} />
          <Route path="/reports" element={<ProtectedRoute roles={["Admin"]}><div>Reports</div></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Reports")).toBeInTheDocument();
  });
});
