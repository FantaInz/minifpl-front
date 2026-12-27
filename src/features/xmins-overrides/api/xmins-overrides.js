import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

const X_MINS_OVERRIDES_QUERY_KEY = ["xminsOverrides"];

const getApiError = (error) =>
  error.response?.data?.detail ||
  error.response?.data?.message ||
  error.message ||
  "Could not update xMins overrides.";

export const getXminsOverrides = async () => {
  try {
    return await api.get("/api/admin/xmins-overrides");
  } catch (error) {
    console.error("Could not load xMins overrides:", error.response || error);
    throw new Error(getApiError(error));
  }
};

export const upsertXminsOverride = async ({ playerId, ...payload }) => {
  try {
    return await api.put(`/api/admin/xmins-overrides/${playerId}`, payload);
  } catch (error) {
    console.error("Could not save xMins override:", error.response || error);
    throw new Error(getApiError(error));
  }
};

export const deleteXminsOverride = async (playerId) => {
  try {
    return await api.delete(`/api/admin/xmins-overrides/${playerId}`);
  } catch (error) {
    console.error("Could not delete xMins override:", error.response || error);
    throw new Error(getApiError(error));
  }
};

export const clearXminsOverrides = async () => {
  try {
    return await api.delete("/api/admin/xmins-overrides");
  } catch (error) {
    console.error("Could not clear xMins overrides:", error.response || error);
    throw new Error(getApiError(error));
  }
};

export const useXminsOverrides = () =>
  useQuery({
    queryKey: X_MINS_OVERRIDES_QUERY_KEY,
    queryFn: getXminsOverrides,
  });

const useOverrideMutation = (mutationFn) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: X_MINS_OVERRIDES_QUERY_KEY }),
  });
};

export const useUpsertXminsOverride = () =>
  useOverrideMutation(upsertXminsOverride);

export const useDeleteXminsOverride = () =>
  useOverrideMutation(deleteXminsOverride);

export const useClearXminsOverrides = () =>
  useOverrideMutation(clearXminsOverrides);
