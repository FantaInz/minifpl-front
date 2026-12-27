import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import PlanDetailsAccordion from "./plan-details-accordion";
import ThemeWrapper from "@/testing/theme-wrapper";

describe("PlanDetailsAccordion", () => {
  it("shows a badge for each active chip in the plan", () => {
    render(
      <PlanDetailsAccordion
        planDetails={{
          start_gameweek: 20,
          end_gameweek: 20,
          squads: [{ active_chip: "bboost", estimated_points: 80 }],
          transfers: [{}],
        }}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByLabelText("planDetails.activeChip")).toHaveTextContent(
      "BB",
    );
  });
});
