import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Pitch, { splitPlayersByPickOrder } from "./pitch";
import ThemeWrapper from "@/testing/theme-wrapper";

vi.mock("@/assets/Football_field.svg", () => ({
  default: "data:image/svg+xml,test(foo)",
}));

const player = (id, pickPosition, position = "Midfielder") => ({
  id,
  pickPosition,
  name: `Player ${id}`,
  position,
});

describe("splitPlayersByPickOrder", () => {
  it("uses FPL pick positions to put the reserve goalkeeper first and retain outfield order", () => {
    const players = [
      player(15, 15, "Forward"),
      player(1, 1, "Goalkeeper"),
      player(13, 13, "Defender"),
      player(12, 12, "Goalkeeper"),
      player(2, 2, "Defender"),
      player(14, 14, "Midfielder"),
    ];

    const { mainPlayers, benchPlayers } = splitPlayersByPickOrder(players);

    expect(mainPlayers.map(({ id }) => id)).toEqual([1, 2]);
    expect(benchPlayers.map(({ id }) => id)).toEqual([12, 13, 14, 15]);
  });

  it("renders the shared field image behind the starting players", () => {
    const players = Array.from({ length: 5 }, (_, index) => ({
      ...player(index + 1, null),
      team: { id: 1, name: "Arsenal" },
      points: [0],
      expectedPoints: [1],
    }));
    render(<Pitch players={players} gameweek={1} displayMode="expected" />, {
      wrapper: ThemeWrapper,
    });

    const field =
      screen.getByTitle("1").parentElement.parentElement.parentElement
        .parentElement;
    const fieldRule = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .find(
        (rule) => rule.selectorText === `.${field.className.split(" ").at(-1)}`,
      );
    expect(fieldRule.style.getPropertyValue("background-image")).toBe(
      'url("data:image/svg+xml,test(foo)")',
    );
  });

  it("keeps the supplied order when no FPL pick positions are available", () => {
    const players = [
      ...Array.from({ length: 11 }, (_, index) => player(index + 1, null)),
      player(14, null),
      player(12, null),
      player(13, null),
      player(15, null),
    ];

    const { benchPlayers } = splitPlayersByPickOrder(players);

    expect(benchPlayers.map(({ id }) => id)).toEqual([14, 12, 13, 15]);
  });

  it("marks both captain and vice-captain in the rendered squad", () => {
    const players = Array.from({ length: 5 }, (_, index) => ({
      ...player(index + 1, null),
      team: { id: 1, name: "Arsenal" },
      points: [0],
      expectedPoints: [1],
    }));
    render(
      <Pitch
        players={players}
        gameweek={1}
        displayMode="expected"
        captainId={1}
        viceCaptainId={2}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByLabelText("player.captain")).toHaveTextContent("C");
    expect(screen.getByLabelText("player.viceCaptain")).toHaveTextContent("V");
  });

  it("renders live player points in actual display mode", () => {
    const players = Array.from({ length: 5 }, (_, index) => ({
      ...player(index + 1, null),
      team: { id: 1, name: "Arsenal" },
      points: [0],
      expectedPoints: [1],
      actual_points: index === 0 ? 12 : null,
    }));
    render(<Pitch players={players} gameweek={1} displayMode="actual" />, {
      wrapper: ThemeWrapper,
    });

    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });
});
