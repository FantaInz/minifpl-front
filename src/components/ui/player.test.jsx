import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Player from "./player";
import ThemeWrapper from "@/testing/theme-wrapper";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe("Player", () => {
  it("does not render an empty points section when points are missing", () => {
    render(<Player name="David Raya" team={{ name: "Arsenal" }} />, {
      wrapper: ThemeWrapper,
    });

    const name = screen.getByText("Raya");
    expect(name.parentElement.children).toHaveLength(1);
  });

  it("does not show points that do not match the selected display mode", () => {
    render(
      <Player
        name="David Raya"
        team={{ name: "Arsenal" }}
        points={{ actual: null, expected: 5, mode: "actual" }}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByText("Raya").parentElement.children).toHaveLength(1);
  });

  it("displays the official web name when provided", () => {
    render(
      <Player
        name="Evanilson Barbosa"
        webName="Evanilson"
        team={{ name: "Bournemouth" }}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByText("Evanilson")).toBeInTheDocument();
    expect(screen.queryByText("Barbosa")).not.toBeInTheDocument();
  });

  it("renders a compact captain badge outside the card and formats expected points", () => {
    render(
      <Player
        name="David Raya"
        team={{ name: "Arsenal" }}
        isCaptain
        fixedExpectedPoints
        points={{ actual: 2, expected: 3.6, mode: "both" }}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByText("3.60")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByLabelText("player.captain")).toHaveTextContent("C");
    expect(screen.getByTitle("player.captain")).toBeInTheDocument();
    expect(screen.getByText("Raya").parentElement).not.toContainElement(
      screen.getByLabelText("player.captain"),
    );
  });

  it("renders live points as an integer in a blue pill", () => {
    render(
      <Player
        name="David Raya"
        team={{ name: "Arsenal" }}
        points={{ actual: 12, mode: "live" }}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.queryByText("12.00")).not.toBeInTheDocument();
  });

  it("renders a vice-captain badge with a translated title", () => {
    render(
      <Player name="Bukayo Saka" team={{ name: "Arsenal" }} isViceCaptain />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByLabelText("player.viceCaptain")).toHaveTextContent("V");
    expect(screen.getByTitle("player.viceCaptain")).toBeInTheDocument();
    expect(screen.queryByLabelText("player.captain")).not.toBeInTheDocument();
  });
});
