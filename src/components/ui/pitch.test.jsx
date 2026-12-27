import { describe, expect, it } from "vitest";
import { splitPlayersByPickOrder } from "./pitch";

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
});
