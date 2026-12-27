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
});
