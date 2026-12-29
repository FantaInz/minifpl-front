import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import NavBar from "./navbar";
import ThemeWrapper from "@/testing/theme-wrapper";
import { paths } from "@/config/paths";

const mockLogout = vi.fn();

vi.mock("@/lib/auth", () => ({
  useLogout: () => ({
    mutateAsync: mockLogout,
  }),
}));

describe("NavBar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders logo, links, and logout button", () => {
    render(<NavBar />, { wrapper: ThemeWrapper });

    expect(screen.getByTestId("nav-navbar.solver-desktop")).toBeInTheDocument();
    expect(screen.getByTestId("nav-navbar.plans-desktop")).toBeInTheDocument();
    expect(
      screen.getByTestId("nav-navbar.predictions-desktop"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("nav-navbar.dreamteam-desktop"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("nav-navbar.minileague-desktop"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("nav-navbar.xminsoverrides-desktop"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("logo-icon")).toBeInTheDocument();
    expect(screen.getByTestId("logout-button")).toBeInTheDocument();
  });

  it("navigates to correct paths", () => {
    render(<NavBar />, { wrapper: ThemeWrapper });

    expect(
      screen.getByTestId("nav-navbar.solver-desktop").closest("a"),
    ).toHaveAttribute("href", paths.app.solver.path);
    expect(
      screen.getByTestId("nav-navbar.plans-desktop").closest("a"),
    ).toHaveAttribute("href", paths.app.plans.path);
    expect(
      screen.getByTestId("nav-navbar.predictions-desktop").closest("a"),
    ).toHaveAttribute("href", paths.app.predictions.path);
    expect(
      screen.getByTestId("nav-navbar.dreamteam-desktop").closest("a"),
    ).toHaveAttribute("href", paths.app.dreamTeam.path);
    expect(
      screen.getByTestId("nav-navbar.minileague-desktop").closest("a"),
    ).toHaveAttribute("href", paths.app.miniLeague.path);
    expect(
      screen.getByTestId("nav-navbar.xminsoverrides-desktop").closest("a"),
    ).toHaveAttribute("href", paths.app.xminsOverrides.path);
  });

  it("opens and closes the mobile navigation", () => {
    render(<NavBar />, { wrapper: ThemeWrapper });

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(
      screen.getByRole("button", { name: "Close menu" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("nav-navbar.solver-mobile")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(
      screen.getByRole("button", { name: "Open menu" }),
    ).toBeInTheDocument();
  });

  it("logs out when clicking the logout button", async () => {
    render(<NavBar />, { wrapper: ThemeWrapper });

    const logoutButton = screen.getByTestId("logout-button");

    await act(async () => {
      fireEvent.click(logoutButton);
    });

    expect(mockLogout).toHaveBeenCalled();
  });
});
