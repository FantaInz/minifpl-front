import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client";

export const getDreamTeam = (week) => api.get(`/api/squad/dream_team/${week}`);

export const useDreamTeam = (week) =>
  useQuery({
    queryKey: ["dreamTeam", week],
    queryFn: () => getDreamTeam(week),
    enabled: Boolean(week),
    staleTime: 0,
  });
