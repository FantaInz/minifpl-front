import { describe, expect, it } from "vitest";
import useProcessedPlayers from "./use-processed-players";

const player = (id, name, position, expectedPoints, pickPosition) => ({
  id,
  name,
  position,
  pickPosition,
  expectedPoints: [expectedPoints],
  points: [0],
});

const makePlan = (subs) => ({
  start_gameweek: 1,
  squads: [{ team: [], subs }],
});

describe("useProcessedPlayers", () => {
  it("puts the goalkeeper first and sorts solver outfield substitutes by points", () => {
    const subs = [
      player(3, "Zed", "Defender", 4),
      player(1, "Keeper", "Goalkeeper", 1),
      player(2, "Alpha", "Forward", 4),
      player(4, "Mid", "Midfielder", 7),
    ];

    const result = useProcessedPlayers(makePlan(subs), 1);

    expect(result.map(({ id }) => id)).toEqual([1, 4, 2, 3]);
  });

  it("preserves FPL outfield pick positions rather than reordering by points", () => {
    const subs = [
      player(3, "Third", "Forward", 12, 15),
      player(1, "Keeper", "Goalkeeper", 1, 12),
      player(2, "First", "Defender", 2, 13),
      player(4, "Second", "Midfielder", 4, 14),
    ];

    const result = useProcessedPlayers(makePlan(subs), 1);

    expect(result.map(({ id }) => id)).toEqual([1, 2, 4, 3]);
  });
});
