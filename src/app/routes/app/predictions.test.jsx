import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, vi, beforeEach, expect } from "vitest";
import PredictionsPage from "./predictions";
import ThemeWrapper from "@/testing/theme-wrapper";
import * as usePlayersHook from "@/features/search/api/search-players";
import * as useMaxWeekHook from "@/features/search/api/get-max-predictions";
import { useUser } from "@/lib/auth";
import { useSquad } from "@/features/solver/api/get-squad";

vi.mock("@/features/search/api/search-players");
vi.mock("@/features/search/api/get-max-predictions");
vi.mock("@/lib/auth", () => ({ useUser: vi.fn() }));
vi.mock("@/features/solver/api/get-squad", () => ({ useSquad: vi.fn() }));
vi.mock("@/features/search/result-table", () => ({
  __esModule: true,
  default: vi.fn(({ startGameweek, endGameweek, players }) => (
    <div data-testid="mock-result-table">
      <p data-testid="start-gameweek">Start Gameweek: {startGameweek}</p>
      <p data-testid="end-gameweek">End Gameweek: {endGameweek}</p>
      <ul data-testid="players-list">
        {players.map((player, index) => (
          <li key={player.id || index} data-testid="player">
            {player.name} - {player.team.name} ({player.position}) -{" "}
            {(player.price / 10).toFixed(1)} mln
          </li>
        ))}
      </ul>
    </div>
  )),
}));

vi.mock("@/features/search/search-form", () => ({
  __esModule: true,
  default: vi.fn(({ nextGameweek, onSubmit }) => (
    <div data-testid="mock-search-form">
      <span data-testid="next-gameweek">{nextGameweek}</span>
      <button
        onClick={() =>
          onSubmit({ startGameweek: String(nextGameweek), rangeGameweek: "5" })
        }
      >
        Search
      </button>
    </div>
  )),
}));

describe("PredictionsPage", () => {
  const mockUseMaxWeek = vi.spyOn(useMaxWeekHook, "useMaxWeek");
  const mockUsePlayers = vi.spyOn(usePlayersHook, "usePlayers");

  beforeEach(() => {
    vi.clearAllMocks();
    useUser.mockReturnValue({ data: { squad_id: 123 }, isLoading: false });
    useSquad.mockReturnValue({ data: { lastUpdate: 18 }, isLoading: false });
  });

  it("starts at the solver's next gameweek and displays five forecast weeks", async () => {
    mockUseMaxWeek.mockReturnValue({ data: 25, isLoading: false });
    mockUsePlayers.mockReturnValue({
      data: {
        players: [
          {
            id: 1,
            name: "Player",
            team: { name: "Team" },
            position: "Forward",
            price: 50,
          },
        ],
        totalPages: 1,
      },
      isLoading: false,
    });
    render(<PredictionsPage />, { wrapper: ThemeWrapper });
    expect(screen.getByTestId("next-gameweek")).toHaveTextContent("19");
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByTestId("start-gameweek")).toHaveTextContent("19");
    expect(screen.getByTestId("end-gameweek")).toHaveTextContent("23");
  });

  it("limits the range to available predictions and reports an unavailable squad", () => {
    mockUseMaxWeek.mockReturnValue({ data: 20, isLoading: false });
    mockUsePlayers.mockReturnValue({
      data: {
        players: [
          {
            id: 1,
            name: "Player",
            team: { name: "Team" },
            position: "Forward",
            price: 50,
          },
        ],
        totalPages: 1,
      },
      isLoading: false,
    });
    const { rerender } = render(<PredictionsPage />, { wrapper: ThemeWrapper });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByTestId("end-gameweek")).toHaveTextContent("20");
    useSquad.mockReturnValue({ error: new Error("offline"), isLoading: false });
    rerender(<PredictionsPage />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "searchForm.squadError",
    );
  });

  it("renders the search form and passes correct props to ResultTable", async () => {
    mockUseMaxWeek.mockReturnValue({
      data: 38,
      isLoading: false,
      error: null,
    });
    mockUsePlayers.mockReturnValue({
      data: {
        players: [
          {
            id: 1,
            name: "Player 1",
            team: { name: "Team A" },
            position: "Goalkeeper",
            price: 50,
            expectedPoints: [1.2, 2.3, 3.4],
            points: [1, 2, 3],
          },
        ],
        totalPages: 3,
      },
      isLoading: false,
      error: null,
    });

    render(<PredictionsPage />, { wrapper: ThemeWrapper });

    expect(screen.getByTestId("mock-result-table")).toBeInTheDocument();

    const players = screen.getAllByTestId("player");
    expect(players).toHaveLength(1);
    expect(players[0]).toHaveTextContent(
      "Player 1 - Team A (Goalkeeper) - 5.0 mln",
    );
  });

  it("renders the loading state initially", () => {
    mockUseMaxWeek.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });
    mockUsePlayers.mockReturnValue({
      data: null,
      isLoading: true,
      error: null,
    });

    render(<PredictionsPage />, { wrapper: ThemeWrapper });

    expect(screen.getByText("loading.data")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("handles pagination changes", async () => {
    mockUseMaxWeek.mockReturnValue({ data: 38, isLoading: false, error: null });
    mockUsePlayers.mockReturnValue({
      data: {
        players: [
          {
            id: 1,
            name: "Player 1",
            team: { name: "Team A" },
            position: "Goalkeeper",
            price: 50,
            expectedPoints: [1.2, 2.3, 3.4],
            points: [1, 2, 3],
          },
        ],
        totalPages: 3,
      },
      isLoading: false,
      error: null,
    });

    render(<PredictionsPage />, { wrapper: ThemeWrapper });

    const pageTwoButton = screen.getByRole("button", { name: /page 2/i });
    fireEvent.click(pageTwoButton);

    await waitFor(() => {
      expect(mockUsePlayers).toHaveBeenCalledWith(
        expect.objectContaining({
          pageNumber: 1,
        }),
        expect.anything(),
      );
    });
  });

  it("renders 'no results' when there are no players", async () => {
    mockUseMaxWeek.mockReturnValue({ data: 38, isLoading: false, error: null });
    mockUsePlayers.mockReturnValue({
      data: { players: [], totalPages: 0 },
      isLoading: false,
      error: null,
    });

    render(<PredictionsPage />, { wrapper: ThemeWrapper });

    expect(screen.getByText("search.noResults")).toBeInTheDocument();
  });
});
