import { describe, expect, it } from "vitest";
import { getTeamKit, TEAM_KITS } from "./team-kits";

describe("getTeamKit", () => {
  it("maps all 2026/27 FPL short names and names to complete kits", () => {
    const currentTeams = [
      ["ARS", "Arsenal"],
      ["AVL", "Aston Villa"],
      ["BOU", "Bournemouth"],
      ["BRE", "Brentford"],
      ["BHA", "Brighton"],
      ["CHE", "Chelsea"],
      ["COV", "Coventry City"],
      ["CRY", "Crystal Palace"],
      ["EVE", "Everton"],
      ["FUL", "Fulham"],
      ["HUL", "Hull City"],
      ["IPS", "Ipswich Town"],
      ["LEE", "Leeds"],
      ["LIV", "Liverpool"],
      ["MCI", "Man City"],
      ["MUN", "Man Utd"],
      ["NEW", "Newcastle"],
      ["NFO", "Nott'm Forest"],
      ["SUN", "Sunderland"],
      ["TOT", "Spurs"],
    ];

    expect(Object.keys(TEAM_KITS)).toHaveLength(20);
    for (const [shortName, name] of currentTeams) {
      expect(getTeamKit({ short_name: shortName }).code).toBe(shortName);
      const kit = getTeamKit({ name });
      expect(kit.code).toBe(shortName);
      for (const color of [
        kit.primary,
        kit.sleeves,
        kit.accent,
        kit.goalkeeper,
      ]) {
        expect(color).toMatch(/^#[0-9A-F]{6}$/i);
      }
    }
  });

  it("returns a safe fallback for an unknown team", () => {
    expect(getTeamKit("unknown").code).toBe("UNK");
  });
});
