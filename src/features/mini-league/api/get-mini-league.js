import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const getMiniLeague = async (leagueId, userEntryId) => {
  try {
    return await api.get(`/api/mini-league/${leagueId}`, {
      params: userEntryId ? { user_entry_id: userEntryId } : undefined,
    });
  } catch (error) {
    console.error(
      "Błąd pobierania danych Mini-League:",
      error.response || error.message,
    );
    throw new Error(
      error.response?.data?.detail ||
        "Nie udało się pobrać danych Mini-League.",
    );
  }
};

export const getMiniLeagueQueryOptions = (leagueId, userEntryId) =>
  queryOptions({
    queryKey: ["miniLeague", leagueId, userEntryId],
    queryFn: () => getMiniLeague(leagueId, userEntryId),
    enabled: Boolean(leagueId),
  });

export const useMiniLeague = (leagueId, userEntryId) =>
  useQuery(getMiniLeagueQueryOptions(leagueId, userEntryId));
