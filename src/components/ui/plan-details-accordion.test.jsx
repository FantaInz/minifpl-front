import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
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

  it("shows the vice-captain when the backend includes one", () => {
    render(
      <PlanDetailsAccordion
        planDetails={{
          start_gameweek: 20,
          end_gameweek: 20,
          squads: [
            {
              captain: { name: "Captain" },
              vice_captain: { name: "Vice-Captain" },
            },
          ],
          transfers: [{}],
        }}
      />,
      { wrapper: ThemeWrapper },
    );

    fireEvent.click(
      screen.getByRole("button", { name: /planDetails.gameweek/ }),
    );
    expect(screen.getByText("planDetails.viceCaptain")).toBeInTheDocument();
    expect(screen.getByText("Vice-Captain")).toBeInTheDocument();
  });

  it("hides players transferred both ways only within the same gameweek", () => {
    render(
      <PlanDetailsAccordion
        planDetails={{
          start_gameweek: 20,
          end_gameweek: 21,
          squads: [{ active_chip: "wildcard" }, {}],
          transfers: [
            {
              transfer_out: [
                { id: 1, name: "Same" },
                { id: 2, name: "Sold" },
              ],
              transfer_in: [
                { id: 1, name: "Same" },
                { id: 3, name: "Bought" },
              ],
            },
            { transfer_out: [{ id: 3, name: "Bought" }], transfer_in: null },
          ],
        }}
      />,
      { wrapper: ThemeWrapper },
    );

    const triggers = screen.getAllByRole("button", {
      name: /planDetails.gameweek/,
    });
    fireEvent.click(triggers[0]);
    expect(screen.queryByText("Same")).not.toBeInTheDocument();
    expect(screen.getByText("Sold")).toBeInTheDocument();
    expect(screen.getAllByText("Bought")).toHaveLength(2);
    fireEvent.click(triggers[1]);
    expect(screen.getAllByText("Bought")).toHaveLength(2);
    expect(screen.getByText("planDetails.noTransfers")).toBeInTheDocument();
  });

  it("shows no transfers when both lists cancel out", () => {
    render(
      <PlanDetailsAccordion
        planDetails={{
          start_gameweek: 20,
          end_gameweek: 20,
          squads: [{}],
          transfers: [
            {
              transfer_out: [{ id: 1, name: "Same" }],
              transfer_in: [{ id: 1, name: "Same" }],
            },
          ],
        }}
      />,
      { wrapper: ThemeWrapper },
    );
    fireEvent.click(
      screen.getByRole("button", { name: /planDetails.gameweek/ }),
    );
    expect(screen.queryByText("Same")).not.toBeInTheDocument();
    expect(screen.getAllByText("planDetails.noTransfers")).toHaveLength(2);
  });
});
