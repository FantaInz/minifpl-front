import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

import DreamTeamPage from "./dream-team";
import { Provider } from "@/components/ui/provider";
import { api } from "@/lib/api-client";
import { useMaxWeek } from "@/features/search/api/get-max-predictions";
import { useSquad } from "@/features/solver/api/get-squad";
import { useUser } from "@/lib/auth";

vi.mock("@/lib/api-client", () => ({ api: { get: vi.fn() } }));
vi.mock("@/features/search/api/get-max-predictions", () => ({
  useMaxWeek: vi.fn(),
}));
vi.mock("@/features/solver/api/get-squad", () => ({ useSquad: vi.fn() }));
vi.mock("@/lib/auth", () => ({ useUser: vi.fn() }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

const player = (id, position, price = 60) => ({
  id,
  name: `Player ${id}`,
  webName: `Player ${id}`,
  position,
  price,
  team: { id: 1, name: "Arsenal" },
  points: Array(38).fill(0),
  expectedPoints: Array(38).fill("4.25"),
});
const team = [
  player(1, "Goalkeeper"),
  ...[2, 3, 4].map((id) => player(id, "Defender")),
  ...[5, 6, 7, 8].map((id) => player(id, "Midfielder")),
  ...[9, 10, 11].map((id) => player(id, "Forward")),
];
const subs = [
  player(12, "Goalkeeper", 45),
  player(15, "Forward", 55),
  player(13, "Defender", 40),
  player(14, "Midfielder", 50),
];
const result = {
  gameweek: 19,
  team,
  subs,
  captain: team[4],
  vice_captain: team[3],
  estimated_points: "51.00",
};

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>
      <Provider>
        <DreamTeamPage />
      </Provider>
    </QueryClientProvider>,
  );
};

describe("DreamTeamPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMaxWeek.mockReturnValue({ data: 20 });
    useUser.mockReturnValue({ data: { squad_id: 123 } });
    useSquad.mockReturnValue({ data: { lastUpdate: 18 } });
    api.get.mockResolvedValue(result);
  });

  it("renders the backend squad, captain, cost, points and ordered bench", async () => {
    renderPage();
    expect(
      await screen.findByText("85.0M / 100.0M", { exact: false }),
    ).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/api/squad/dream_team/19");
    expect(screen.getByText("51.00")).toBeInTheDocument();
    expect(screen.getByText("dreamTeam.points")).toBeInTheDocument();
    expect(screen.getAllByText("dreamTeam.captain")).toHaveLength(1);
    expect(screen.getByLabelText("player.captain")).toHaveTextContent("C");
    expect(screen.getByLabelText("player.viceCaptain")).toHaveTextContent("V");
    expect(screen.getByText("dreamTeam.viceCaptain")).toBeInTheDocument();
    expect(screen.getAllByText("4.25")).toHaveLength(15);
    expect(
      Array.from(screen.getByLabelText("dreamTeam.gameweek").options)
        .slice(1)
        .map((option) => option.value),
    ).toEqual(["19", "20"]);
    const bench = screen.getByText("dreamTeam.bench").parentElement;
    expect(within(bench).getByText("4.5M")).toBeInTheDocument();
    expect(within(bench).getByText("5.5M")).toBeInTheDocument();
    expect(
      within(bench)
        .getAllByTitle(/Player/)
        .map((node) => node.textContent),
    ).toEqual(["Player 12", "Player 15", "Player 13", "Player 14"]);
  });

  it("fetches a different gameweek when selected", async () => {
    renderPage();
    await screen.findByText("51.00");
    fireEvent.change(screen.getByLabelText("dreamTeam.gameweek"), {
      target: { value: "20" },
    });

    expect(await screen.findByText("51.00")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith("/api/squad/dream_team/20");
    fireEvent.change(screen.getByLabelText("dreamTeam.gameweek"), {
      target: { value: "19" },
    });
    expect(await screen.findByText("51.00")).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledTimes(3);
  });

  it("shows two decimal places for starters and substitutes", async () => {
    api.get.mockResolvedValue({
      ...result,
      team: [
        { ...team[0], expectedPoints: Array(38).fill("3.6") },
        ...team.slice(1),
      ],
      subs: [
        { ...subs[0], expectedPoints: Array(38).fill("5") },
        ...subs.slice(1),
      ],
    });
    renderPage();

    expect(await screen.findByText("3.60")).toBeInTheDocument();
    expect(screen.getByText("5.00")).toBeInTheDocument();
  });

  it("shows an API error", async () => {
    api.get.mockRejectedValue(new Error("offline"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "dreamTeam.error",
    );
  });

  it("does not allow selection or fetch when there are no upcoming gameweeks", () => {
    useUser.mockReturnValue({ data: {} });
    useSquad.mockReturnValue({});
    renderPage();
    expect(screen.getByText("dreamTeam.noUpcoming")).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
    expect(
      screen.queryByLabelText("dreamTeam.gameweek"),
    ).not.toBeInTheDocument();
  });
});
