export const TEAM_KITS = {
  ARS: {
    name: "Arsenal",
    primary: "#EF0107",
    sleeves: "#FFFFFF",
    accent: "#9C824A",
    goalkeeper: "#F5C542",
  },
  AVL: {
    name: "Aston Villa",
    primary: "#670E36",
    sleeves: "#95BFE5",
    accent: "#95BFE5",
    goalkeeper: "#8BC34A",
  },
  BOU: {
    name: "Bournemouth",
    primary: "#D71920",
    sleeves: "#111111",
    accent: "#FFFFFF",
    stripe: "#111111",
    goalkeeper: "#F5C542",
  },
  BRE: {
    name: "Brentford",
    primary: "#D20000",
    sleeves: "#FFFFFF",
    accent: "#FFFFFF",
    stripe: "#FFFFFF",
    goalkeeper: "#6C4AB6",
  },
  BHA: {
    name: "Brighton",
    primary: "#0057B8",
    sleeves: "#FFFFFF",
    accent: "#FFFFFF",
    stripe: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  CHE: {
    name: "Chelsea",
    primary: "#034694",
    sleeves: "#034694",
    accent: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  COV: {
    name: "Coventry City",
    primary: "#00AEEF",
    sleeves: "#0057B8",
    accent: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  CRY: {
    name: "Crystal Palace",
    primary: "#1B458F",
    sleeves: "#C41230",
    accent: "#FFFFFF",
    stripe: "#C41230",
    goalkeeper: "#8BC34A",
  },
  EVE: {
    name: "Everton",
    primary: "#003399",
    sleeves: "#003399",
    accent: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  FUL: {
    name: "Fulham",
    primary: "#FFFFFF",
    sleeves: "#111111",
    accent: "#D71920",
    goalkeeper: "#7B4AB5",
  },
  HUL: {
    name: "Hull City",
    primary: "#F5A623",
    sleeves: "#111111",
    accent: "#111111",
    stripe: "#111111",
    goalkeeper: "#7B4AB5",
  },
  IPS: {
    name: "Ipswich Town",
    primary: "#0046A8",
    sleeves: "#FFFFFF",
    accent: "#D71920",
    goalkeeper: "#F5C542",
  },
  LEE: {
    name: "Leeds",
    primary: "#FFFFFF",
    sleeves: "#FFFFFF",
    accent: "#1D428A",
    goalkeeper: "#F5C542",
  },
  LIV: {
    name: "Liverpool",
    primary: "#C8102E",
    sleeves: "#C8102E",
    accent: "#F6EB61",
    goalkeeper: "#6C4AB6",
  },
  MCI: {
    name: "Man City",
    primary: "#6CABDD",
    sleeves: "#6CABDD",
    accent: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  MUN: {
    name: "Man Utd",
    primary: "#DA291C",
    sleeves: "#DA291C",
    accent: "#FFFFFF",
    goalkeeper: "#8BC34A",
  },
  NEW: {
    name: "Newcastle",
    primary: "#111111",
    sleeves: "#FFFFFF",
    accent: "#D71920",
    stripe: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  NFO: {
    name: "Nott'm Forest",
    primary: "#D71920",
    sleeves: "#D71920",
    accent: "#FFFFFF",
    goalkeeper: "#8BC34A",
  },
  SUN: {
    name: "Sunderland",
    primary: "#D71920",
    sleeves: "#FFFFFF",
    accent: "#111111",
    stripe: "#FFFFFF",
    goalkeeper: "#F5C542",
  },
  TOT: {
    name: "Spurs",
    primary: "#FFFFFF",
    sleeves: "#FFFFFF",
    accent: "#132257",
    goalkeeper: "#8BC34A",
  },
};

const normalizeTeamKey = (value) =>
  String(value || "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "");

const TEAM_LOOKUP = Object.fromEntries(
  Object.entries(TEAM_KITS).flatMap(([code, kit]) => [
    [normalizeTeamKey(code), code],
    [normalizeTeamKey(kit.name), code],
  ]),
);

TEAM_LOOKUP.NOTTMFOREST = "NFO";
TEAM_LOOKUP.MANCITY = "MCI";
TEAM_LOOKUP.MANUTD = "MUN";
TEAM_LOOKUP.TOTTENHAMHOTSPUR = "TOT";

export const getTeamKit = (team) => {
  const candidates =
    typeof team === "object" && team !== null
      ? [team.short_name, team.code, team.name]
      : [team];

  for (const candidate of candidates) {
    const code = TEAM_LOOKUP[normalizeTeamKey(candidate)];
    if (code) return { code, ...TEAM_KITS[code] };
  }

  return {
    code: "UNK",
    name: "Unknown team",
    primary: "#5B6470",
    sleeves: "#414852",
    accent: "#FFFFFF",
    goalkeeper: "#F5C542",
  };
};
