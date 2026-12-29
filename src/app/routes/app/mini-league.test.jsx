import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import MiniLeaguePage from "./mini-league";
import { useMiniLeague } from "@/features/mini-league/api/get-mini-league";
import { useUserLeagues } from "@/features/mini-league/api/get-user-leagues";
import { usePlayers } from "@/features/search/api/search-players";
import { useUser } from "@/lib/auth";
import ThemeWrapper from "@/testing/theme-wrapper";

vi.mock("@/features/mini-league/api/get-mini-league");
vi.mock("@/features/mini-league/api/get-user-leagues");
vi.mock("@/features/search/api/search-players");
vi.mock("@/lib/auth", () => ({
  useUser: vi.fn(),
}));

describe("MiniLeaguePage", () => {
  beforeEach(() => {
    localStorage.removeItem("miniLeagueId");
    useUser.mockReturnValue({ data: { squad_id: 100 } });
    useUserLeagues.mockReturnValue({
      data: [{ id: 1234, name: "My Private League" }],
      isLoading: false,
      error: null,
    });
    usePlayers.mockReturnValue({
      data: {
        players: [
          { id: 10, name: "Player Ten" },
          { id: 20, name: "Player Twenty" },
        ],
      },
    });
  });

  it("loads rival standings and maps player EO names", () => {
    useMiniLeague.mockReturnValue({
      data: {
        is_truncated: true,
        analyzed_rivals_count: 2,
        standings: [
          {
            entry_id: 100,
            position: 1,
            team_name: "My team",
            manager_name: "Me",
            points: 100,
          },
          {
            entry_id: 200,
            position: 2,
            team_name: "Rival team",
            manager_name: "Rival manager",
            points: 90,
            points_delta_to_user: -10,
            chips: [{ name: "wildcard", event: 4 }],
            event_transfers_cost: 8,
            last_captain: 10,
          },
        ],
        rival_eo: { 10: 0.67, 20: 1.33 },
      },
      isLoading: false,
      error: null,
    });

    render(<MiniLeaguePage />, { wrapper: ThemeWrapper });
    expect(
      screen.getByRole("option", { name: "My Private League (#1234)" }),
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("miniLeague.leagueId"), {
      target: { value: "1234" },
    });

    expect(localStorage.getItem("miniLeagueId")).toBe("1234");
    expect(useMiniLeague).toHaveBeenCalledWith("1234", 100);
    expect(screen.getByText("miniLeague.truncated")).toBeInTheDocument();
    expect(screen.getByText("Rival team")).toBeInTheDocument();
    expect(screen.queryByText("My team")).not.toBeInTheDocument();
    expect(screen.getAllByText("Player Ten")).toHaveLength(2);
    expect(screen.getByText("Player Twenty")).toBeInTheDocument();
    expect(screen.getByText("67%")).toBeInTheDocument();
    expect(screen.getByText("133%")).toBeInTheDocument();
  });

  it("shows API errors without crashing the panel", () => {
    useMiniLeague.mockReturnValue({
      data: null,
      isLoading: false,
      error: new Error("Mini-League request failed"),
    });

    render(<MiniLeaguePage />, { wrapper: ThemeWrapper });
    fireEvent.change(screen.getByLabelText("miniLeague.leagueId"), {
      target: { value: "1234" },
    });

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("miniLeague.title")).toBeInTheDocument();
  });
});
