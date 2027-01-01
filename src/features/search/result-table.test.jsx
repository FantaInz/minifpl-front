import React from "react";
import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ResultTable from "./result-table";
import ThemeWrapper from "@/testing/theme-wrapper";

describe("ResultTable", () => {
  const mockPlayers = [
    {
      id: 1,
      name: "Player 1",
      team: { name: "Team A" },
      position: "Goalkeeper",
      price: 50,
      total_predicted_points: 6.9,
      points_per_million: 1.38,
      expectedPoints: [1.2, 2.3, 3.4],
      points: [1, 2, 3],
    },
    {
      id: 2,
      name: "Player 2",
      team: { name: "Team B" },
      position: "Defender",
      price: 45,
      total_predicted_points: 10.1,
      points_per_million: 2.24,
      expectedPoints: [4.5, 5.6],
      points: [4, 5],
    },
  ];

  it("renders the table with headers and data", () => {
    render(
      <ResultTable startGameweek={1} endGameweek={3} players={mockPlayers} />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByText("resultTable.player")).toBeInTheDocument();
    expect(screen.getByText("resultTable.team")).toBeInTheDocument();
    expect(screen.getByText("resultTable.position")).toBeInTheDocument();
    expect(screen.getByText("resultTable.price")).toBeInTheDocument();
    expect(screen.getByText("resultTable.availability")).toBeInTheDocument();
    expect(screen.getByText("resultTable.value")).toBeInTheDocument();
    expect(screen.getByText("1.38")).toBeInTheDocument();

    expect(screen.getByText("Player 1")).toBeInTheDocument();
    expect(screen.getByText("Team A")).toBeInTheDocument();
    expect(screen.getByText("Goalkeeper")).toBeInTheDocument();
    expect(screen.getByText("5.0")).toBeInTheDocument();
    expect(screen.getByText("1.20")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("handles missing points and expected points gracefully", () => {
    const incompletePlayers = [
      {
        id: 1,
        name: "Player 3",
        team: { name: "Team C" },
        position: "Midfielder",
        availability: 50,
        price: 60,
        total_predicted_points: 6.5,
        points_per_million: 1.08,
        expectedPoints: [undefined, 6.5],
        points: [undefined, 6],
      },
    ];

    render(
      <ResultTable
        startGameweek={1}
        endGameweek={2}
        players={incompletePlayers}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByText("Player 3")).toBeInTheDocument();
    expect(screen.getByText("Team C")).toBeInTheDocument();
    expect(screen.getByText("Midfielder")).toBeInTheDocument();
    expect(screen.getByText("6.0")).toBeInTheDocument();
    expect(screen.getAllByText("resultTable.noData")).toHaveLength(1);
    expect(screen.getAllByText("6.50")).toHaveLength(2);
    expect(screen.getByText("6")).toBeInTheDocument();
  });

  it("shows actual points only for weeks with data on this page and sums the selected range", () => {
    const players = [
      {
        ...mockPlayers[0],
        expectedPoints: [99, "1.25", 2, null],
        total_predicted_points: 3.25,
        points_per_million: 0.65,
        points: [5, null, 0, null],
      },
      {
        ...mockPlayers[1],
        expectedPoints: [99, null, null, null],
        total_predicted_points: 0,
        points_per_million: 0,
        points: [5, null, null, null],
      },
    ];
    const { rerender } = render(
      <ResultTable startGameweek={2} endGameweek={4} players={players} />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getAllByText("resultTable.actualPoints")).toHaveLength(1);
    expect(screen.getByText("resultTable.total")).toBeInTheDocument();
    const firstRow = screen.getByText("Player 1").closest("tr");
    const secondRow = screen.getByText("Player 2").closest("tr");
    expect(within(firstRow).getByText("3.25")).toBeInTheDocument();
    expect(within(firstRow).getByText("0")).toBeInTheDocument();
    expect(within(secondRow).getAllByText("resultTable.noData")).toHaveLength(
      5,
    );

    rerender(
      <ResultTable startGameweek={2} endGameweek={4} players={[players[1]]} />,
    );
    expect(
      screen.queryByText("resultTable.actualPoints"),
    ).not.toBeInTheDocument();
  });

  it("renders 'resultTable.noResults' when players array is empty", () => {
    render(<ResultTable startGameweek={1} endGameweek={3} players={[]} />, {
      wrapper: ThemeWrapper,
    });

    expect(screen.getByText("resultTable.noResults")).toBeInTheDocument();
  });
});
