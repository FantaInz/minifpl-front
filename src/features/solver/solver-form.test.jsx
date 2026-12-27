import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SolverForm from "./solver-form";
import ThemeWrapper from "@/testing/theme-wrapper";
import { usePlayers } from "@/features/search/api/search-players";

vi.mock("@/features/search/api/search-players");

vi.mock("@/features/solver/api/recommend-chips", () => ({
  useRecommendChips: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

describe("SolverForm", () => {
  const mockOnSubmit = vi.fn();

  const mockPlayers = [
    { id: 1, name: "Player A" },
    { id: 2, name: "Player B" },
    { id: 3, name: "Player C" },
  ];

  beforeEach(() => {
    mockOnSubmit.mockClear();
    usePlayers.mockReturnValue({
      data: { players: mockPlayers },
    });
  });

  it("renders with initial fields and data", () => {
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByLabelText("solverForm.planName")).toBeInTheDocument();
    expect(screen.getByText("solverForm.teamId")).toBeInTheDocument();
    expect(screen.getByText("solverForm.teamName")).toBeInTheDocument();
    expect(screen.getByText("solverForm.budget")).toBeInTheDocument();
    expect(screen.getByText("solverForm.freeTransfers")).toBeInTheDocument();
  });

  it("validates required fields", async () => {
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );

    expect(
      await screen.findByText("solverForm.planNameRequired"),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("solverForm.gameweeksRequired"),
    ).toBeInTheDocument();
  });

  it("submits planned chips under their absolute gameweek", async () => {
    const user = userEvent.setup();
    const chipStatus = Object.fromEntries(
      ["wildcard", "freehit", "bboost", "3xc"].map((chip) => [
        chip,
        {
          used_events: [],
          available_first_half: true,
          available_second_half: true,
          renews_at_gw: 20,
          expires_at_gw: 19,
        },
      ]),
    );

    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        chipStatus={chipStatus}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    const gameweeksSelect = screen.getByLabelText("solverForm.gameweeks");
    await user.click(gameweeksSelect);
    await user.keyboard("{ArrowDown}{Enter}");
    fireEvent.change(document.getElementById("planned-chip-5"), {
      target: { value: "wildcard" },
    });
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );

    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        weeks: 2,
        planned_chips: { 5: "wildcard" },
      }),
    );
  });
});
