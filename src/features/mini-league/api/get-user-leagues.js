import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const getUserLeagues = async (entryId) => {
  try {
    return await api.get(`/api/mini-league/user/${entryId}/leagues`, {
      params: { private_only: true },
    });
  } catch (error) {
    console.error(
      "Błąd pobierania lig użytkownika:",
      error.response || error.message,
    );
    throw new Error(
      error.response?.data?.detail || "Nie udało się pobrać listy lig.",
    );
  }
};

export const getUserLeaguesQueryOptions = (entryId) =>
  queryOptions({
    queryKey: ["userMiniLeagues", entryId],
    queryFn: () => getUserLeagues(entryId),
    enabled: Boolean(entryId),
  });

export const useUserLeagues = (entryId) =>
  useQuery(getUserLeaguesQueryOptions(entryId));
