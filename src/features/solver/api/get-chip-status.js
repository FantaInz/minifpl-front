import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const getChipStatus = async (squadId) => {
  try {
    return await api.get(`/api/squad/${squadId}/chips`);
  } catch (error) {
    console.error(
      "Błąd pobierania statusu chipów:",
      error.response || error.message,
    );
    throw new Error(
      error.response?.data?.detail || "Nie udało się pobrać statusu chipów.",
    );
  }
};

export const getChipStatusQueryOptions = (squadId) =>
  queryOptions({
    queryKey: ["chipStatus", squadId],
    queryFn: () => getChipStatus(squadId),
    enabled: !!squadId,
  });

export const useChipStatus = (squadId, { queryConfig = {} } = {}) =>
  useQuery({
    ...getChipStatusQueryOptions(squadId),
    ...queryConfig,
  });
