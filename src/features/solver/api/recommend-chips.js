import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const recommendChips = async ({ squadId, data }) => {
  try {
    return await api.post(`/api/squad/${squadId}/chip-recommendations`, data);
  } catch (error) {
    console.error("Błąd rekomendacji chipów:", error.response || error.message);
    throw new Error(
      error.response?.data?.detail ||
        "Nie udało się obliczyć rekomendacji chipów.",
    );
  }
};

export const useRecommendChips = (options = {}) =>
  useMutation({
    mutationKey: ["recommendChips"],
    mutationFn: recommendChips,
    ...options,
  });
