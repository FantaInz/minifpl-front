import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import SensitivityResults from "./sensitivity-results";
import ThemeWrapper from "@/testing/theme-wrapper";

describe("SensitivityResults", () => {
  it("renders points, movement frequencies, and starting-XI thresholds", () => {
    const result = {
      start_gw: 5,
      captain_stability: [
        { player_id: 1, name: "Haaland", count: 10, frequency: 10 / 12 },
      ],
      transfers_in_stability: [
        { player_id: 2, name: "Player In", count: 9, frequency: 0.75 },
      ],
      transfers_out_stability: [
        { player_id: 3, name: "Player Out", count: 6, frequency: 0.5 },
      ],
      starting_xi_stability: [
        { player_id: 1, name: "Certain", count: 10, frequency: 10 / 12 },
        { player_id: 2, name: "Borderline", count: 5, frequency: 5 / 12 },
      ],
      objective_summary: {
        baseline_points: 42.1,
        mean_points: 41.5,
        min_points: 38.2,
        max_points: 44.7,
        std_points: 1.25,
      },
      n_runs: 12,
      noise_pct: 0.12,
    };

    render(<SensitivityResults result={result} />, { wrapper: ThemeWrapper });

    expect(screen.getByText("42.10")).toBeInTheDocument();
    expect(screen.getByText("38.20–44.70")).toBeInTheDocument();
    expect(screen.getByText("Haaland")).toBeInTheDocument();
    expect(screen.getAllByText("83% (10/12)")).toHaveLength(2);
    expect(screen.getByText("75% (9/12)")).toBeInTheDocument();
    expect(screen.getByText("Certain")).toBeInTheDocument();
    expect(screen.getByText("Borderline")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Certain" }),
    ).toHaveAttribute("aria-valuenow", "83");
    expect(
      screen.getByText("solverForm.sensitivityCertain"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("solverForm.sensitivityBorderline"),
    ).toBeInTheDocument();
  });
});
