import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const runSensitivityAnalysis = async (data) => {
  try {
    return await api.post("/api/algorithm/sensitivity", data);
  } catch (error) {
    console.error("Błąd analizy wrażliwości:", error.response || error.message);
    throw new Error(
      error.response?.data?.detail ||
        "Nie udało się przeprowadzić analizy wrażliwości.",
    );
  }
};

export const useSensitivityAnalysis = (options = {}) =>
  useMutation({
    mutationKey: ["sensitivityAnalysis"],
    mutationFn: runSensitivityAnalysis,
    ...options,
  });
