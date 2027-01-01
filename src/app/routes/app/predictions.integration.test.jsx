import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PredictionsPage from "./predictions";
import ThemeWrapper from "@/testing/theme-wrapper";
import { useUser } from "@/lib/auth";
import { useSquad } from "@/features/solver/api/get-squad";
import { usePlayers } from "@/features/search/api/search-players";
import { useMaxWeek } from "@/features/search/api/get-max-predictions";

vi.mock("@/lib/auth", () => ({ useUser: vi.fn() }));
vi.mock("@/features/solver/api/get-squad", () => ({ useSquad: vi.fn() }));
vi.mock("@/features/search/api/search-players", () => ({
  usePlayers: vi.fn(),
}));
vi.mock("@/features/search/api/get-max-predictions", () => ({
  useMaxWeek: vi.fn(),
}));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, options) => (options?.gw ? `${key}-${options.gw}` : key),
    i18n: { on: vi.fn(), off: vi.fn() },
  }),
}));

describe("Predictions gameweek range", () => {
  beforeEach(() => {
    localStorage.clear();
    useUser.mockReturnValue({ data: { squad_id: 123 }, isLoading: false });
    useSquad.mockReturnValue({ data: { lastUpdate: 18 }, isLoading: false });
    useMaxWeek.mockReturnValue({ data: 25, isLoading: false });
    usePlayers.mockImplementation((filters) => ({
      data: filters
        ? {
            players: [
              {
                id: 1,
                name: "Player",
                team: { name: "Team" },
                position: "Forward",
                price: 50,
                total_predicted_points: 105,
                points_per_million: 21,
                expectedPoints: Array.from({ length: 25 }, (_, index) =>
                  String(index + 1),
                ),
                points: [],
              },
            ],
            totalPages: 1,
          }
        : undefined,
      isLoading: false,
    }));
  });

  it("uses the next five weeks rather than an old saved range", async () => {
    localStorage.setItem(
      "searchForm",
      JSON.stringify({
        searchQuery: "Saved",
        startGameweek: { label: "GW18", value: "18" },
        rangeGameweek: { label: "2", value: "2" },
      }),
    );
    render(<PredictionsPage />, { wrapper: ThemeWrapper });

    expect(usePlayers).toHaveBeenLastCalledWith(
      expect.objectContaining({
        startGameweek: 19,
        rangeGameweek: 5,
        sort_by: "total_predicted_points",
        sort_order: "desc",
        pageSize: 20,
        name: "",
      }),
      expect.anything(),
    );

    const table = screen.getByRole("table");
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((header) => header.textContent);
    expect(
      headers.filter((header) =>
        header.startsWith("resultTable.expectedPoints-"),
      ),
    ).toEqual(
      [19, 20, 21, 22, 23].map((gw) => `resultTable.expectedPoints-${gw}`),
    );
    const row = within(table).getByText("Player").closest("tr");
    expect(within(row).getByText("19.00")).toBeInTheDocument();
    expect(within(row).getByText("23.00")).toBeInTheDocument();
    expect(within(row).getByText("105.00")).toBeInTheDocument();
    expect(within(row).getAllByRole("cell").at(-1)).toHaveTextContent("21.00");
    expect(headers).toContain("resultTable.total");
    expect(headers).toContain("resultTable.value");
    expect(within(row).queryByText("18.00")).not.toBeInTheDocument();
  });

  it("keeps the form mounted and retains edited filters while results load", () => {
    const { rerender } = render(<PredictionsPage />, { wrapper: ThemeWrapper });
    const input = screen.getByPlaceholderText(
      "searchForm.placeholders.searchPlayers",
    );
    fireEvent.change(input, { target: { value: "Salah" } });
    usePlayers.mockReturnValue({ isLoading: true });
    rerender(<PredictionsPage />);
    expect(
      screen.getByPlaceholderText("searchForm.placeholders.searchPlayers"),
    ).toHaveValue("Salah");
    expect(screen.getByRole("status")).toBeInTheDocument();
  });
});
