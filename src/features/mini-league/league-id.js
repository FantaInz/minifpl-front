const LEAGUE_ID_STORAGE_KEY = "miniLeagueId";

export const getStoredLeagueId = () =>
  localStorage.getItem(LEAGUE_ID_STORAGE_KEY) || "";

export const saveLeagueId = (leagueId) => {
  const normalizedLeagueId = String(leagueId || "").trim();
  if (normalizedLeagueId) {
    localStorage.setItem(LEAGUE_ID_STORAGE_KEY, normalizedLeagueId);
  } else {
    localStorage.removeItem(LEAGUE_ID_STORAGE_KEY);
  }
};
