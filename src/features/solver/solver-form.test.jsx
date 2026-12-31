import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  beforeAll,
  afterAll,
} from "vitest";
import SolverForm from "./solver-form";
import ThemeWrapper from "@/testing/theme-wrapper";
import { usePlayers } from "@/features/search/api/search-players";
import { useUserLeagues } from "@/features/mini-league/api/get-user-leagues";
import { useXminsOverrides } from "@/features/xmins-overrides/api/xmins-overrides";

vi.mock("@/features/search/api/search-players");
vi.mock("@/features/mini-league/api/get-user-leagues");
vi.mock("@/features/xmins-overrides/api/xmins-overrides", () => ({
  useXminsOverrides: vi.fn(),
}));

vi.mock("@/features/solver/api/recommend-chips", () => ({
  useRecommendChips: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

describe("SolverForm", () => {
  beforeAll(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
  });
  afterAll(() => vi.unstubAllGlobals());

  const mockOnSubmit = vi.fn();
  const mockOnSensitivityCheck = vi.fn();

  const mockPlayers = [
    { id: 1, name: "Player A", team: { id: 2, name: "Arsenal" } },
    { id: 2, name: "Player B", team: { id: 17, name: "Chelsea" } },
    { id: 3, name: "Player C", team: { id: 2, name: "Arsenal" } },
  ];

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnSensitivityCheck.mockClear();
    localStorage.removeItem("miniLeagueId");
    localStorage.removeItem("minifpl_solver_last_setup_v1");
    usePlayers.mockReturnValue({
      data: { players: mockPlayers },
    });
    useUserLeagues.mockReturnValue({
      data: [{ id: 456, name: "My Private League" }],
      isLoading: false,
      error: null,
    });
    useXminsOverrides.mockReturnValue({ data: [] });
  });

  it("renders with initial fields and data", () => {
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    expect(screen.getByLabelText("solverForm.planName")).toBeInTheDocument();
    expect(screen.getByText("solverForm.teamId")).toBeInTheDocument();
    expect(screen.getByText("solverForm.teamName")).toBeInTheDocument();
    expect(screen.getByText("solverForm.budget")).toBeInTheDocument();
    expect(screen.getByText("solverForm.freeTransfers")).toBeInTheDocument();
  });

  it("validates required fields", async () => {
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    fireEvent.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );

    expect(
      await screen.findByText("solverForm.planNameRequired"),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("solverForm.gameweeksRequired"),
    ).toBeInTheDocument();
  });

  it("shows differential help in a portal outside the collapsible section", async () => {
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    for (const [label, info] of [
      [
        "solverForm.differentialWeightInfoLabel",
        "solverForm.differentialWeightInfo",
      ],
      [
        "solverForm.differentialTopNInfoLabel",
        "solverForm.differentialTopNInfo",
      ],
    ]) {
      const button = screen.getByRole("button", { name: label });
      expect(button).toHaveAttribute("aria-describedby");
      expect(
        document.getElementById(button.getAttribute("aria-describedby")),
      ).toHaveTextContent(info);
      await user.click(button);
      expect(button).toHaveFocus();
      const tooltip = await screen.findByRole("tooltip");
      expect(tooltip).toHaveTextContent(info);
      expect(button.closest('[data-scope="collapsible"]')).not.toContainElement(
        tooltip,
      );
    }
  });

  it("sends differential settings to optimization and sensitivity", async () => {
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
        onSensitivityCheck={mockOnSensitivityCheck}
      />,
      { wrapper: ThemeWrapper },
    );

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    fireEvent.change(screen.getByLabelText("solverForm.differentialWeight"), {
      target: { value: "0.2" },
    });
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(
      await screen.findByText("solverForm.invalidLeagueId"),
    ).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();

    await user.selectOptions(
      screen.getByLabelText("solverForm.leagueId"),
      "456",
    );
    fireEvent.change(screen.getByLabelText("solverForm.differentialTopN"), {
      target: { value: "3" },
    });
    expect(
      screen.queryByLabelText("solverForm.strategyMode"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("solverForm.differentialLeagueId"),
    ).not.toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    await user.click(
      screen.getByRole("button", { name: "solverForm.sensitivityButton" }),
    );
    const expected = expect.objectContaining({
      differential_weight: 0.2,
      mini_league_id: 456,
      mini_league_top_n: 3,
    });
    expect(mockOnSubmit).toHaveBeenCalledWith(expected);
    expect(mockOnSensitivityCheck).toHaveBeenCalledWith(expected);
    for (const payload of [
      mockOnSubmit.mock.calls[0][0],
      mockOnSensitivityCheck.mock.calls[0][0],
    ]) {
      expect(payload).not.toHaveProperty("league_id");
      expect(payload).not.toHaveProperty("strategy_mode");
      expect(payload).not.toHaveProperty("strategy_weight");
    }
  });

  it("rejects out-of-range differential settings for sensitivity", async () => {
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
        onSensitivityCheck={mockOnSensitivityCheck}
      />,
      { wrapper: ThemeWrapper },
    );
    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    fireEvent.change(screen.getByLabelText("solverForm.differentialWeight"), {
      target: { value: "0.55" },
    });
    fireEvent.change(screen.getByLabelText("solverForm.differentialTopN"), {
      target: { value: "21" },
    });
    await user.click(
      screen.getByRole("button", { name: "solverForm.sensitivityButton" }),
    );
    expect(
      await screen.findByText("solverForm.invalidDifferentialWeight"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("solverForm.invalidDifferentialTopN"),
    ).toBeInTheDocument();
    expect(mockOnSensitivityCheck).not.toHaveBeenCalled();
  });

  it("accepts zero differential weight without a mini-league ID", async () => {
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );
    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        differential_weight: 0,
        mini_league_top_n: 5,
      }),
    );
    expect(mockOnSubmit.mock.calls[0][0]).not.toHaveProperty("mini_league_id");
  });

  it("uses the previously selected league for the differential strategy", async () => {
    localStorage.setItem("miniLeagueId", "456");
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );
    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{Enter}");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    expect(screen.getByLabelText("solverForm.leagueId")).toHaveValue("456");
    fireEvent.change(screen.getByLabelText("solverForm.differentialWeight"), {
      target: { value: "0.2" },
    });
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        mini_league_id: 456,
        differential_weight: 0.2,
      }),
    );
  });

  it("submits planned chips under their absolute gameweek", async () => {
    const user = userEvent.setup();
    const chipStatus = Object.fromEntries(
      ["wildcard", "freehit", "bboost", "3xc"].map((chip) => [
        chip,
        {
          used_events: [],
          available_first_half: true,
          available_second_half: true,
          renews_at_gw: 20,
          expires_at_gw: 19,
        },
      ]),
    );

    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        chipStatus={chipStatus}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    const gameweeksSelect = screen.getByLabelText("solverForm.gameweeks");
    await user.click(gameweeksSelect);
    await user.keyboard("{ArrowDown}{Enter}");
    fireEvent.change(document.getElementById("planned-chip-5"), {
      target: { value: "wildcard" },
    });
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );

    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        weeks: 2,
        planned_chips: { 5: "wildcard" },
        max_transfers_per_gw: {},
        use_xmins_overrides: true,
      }),
    );
  });

  it("allows disabling xMins overrides and links to their admin panel", async () => {
    const user = userEvent.setup();
    useXminsOverrides.mockReturnValue({
      data: [{ id: 1 }, { id: 2 }],
    });

    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={0}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    const checkbox = screen.getByRole("checkbox", {
      name: "solverForm.useXminsOverrides",
    });
    expect(checkbox).toBeChecked();
    expect(screen.getByText("solverForm.manageXminsOverrides")).toHaveAttribute(
      "href",
      "/xmins-overrides",
    );
    await user.click(checkbox);
    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{ArrowDown}{Enter}");
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );

    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ use_xmins_overrides: false }),
    );
  });

  it("uses the same constraints for sensitivity checks, including xMins overrides", async () => {
    const user = userEvent.setup();

    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={0}
        onSubmit={mockOnSubmit}
        onSensitivityCheck={mockOnSensitivityCheck}
      />,
      { wrapper: ThemeWrapper },
    );

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{ArrowDown}{Enter}");
    await user.click(
      screen.getByRole("checkbox", {
        name: "solverForm.useXminsOverrides",
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "solverForm.sensitivityButton" }),
    );

    expect(mockOnSensitivityCheck).toHaveBeenCalledWith(
      expect.objectContaining({
        planName: "My plan",
        weeks: 2,
        must_have: [],
        cant_have: [],
        excluded_teams: [],
        max_transfers_per_gw: {},
        use_xmins_overrides: false,
      }),
    );
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("sends selected team IDs to optimization and sensitivity and allows removing them", async () => {
    const user = userEvent.setup();

    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={0}
        onSubmit={mockOnSubmit}
        onSensitivityCheck={mockOnSensitivityCheck}
      />,
      { wrapper: ThemeWrapper },
    );

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{ArrowDown}{Enter}");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.playerRequirementsTitle/,
      }),
    );
    const teamSelect = screen.getByLabelText("solverForm.avoidTeams");
    await user.click(teamSelect);
    await user.click(screen.getByText("Arsenal"));
    await user.click(teamSelect);
    await user.click(screen.getByText("Chelsea"));

    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    await user.click(
      screen.getByRole("button", { name: "solverForm.sensitivityButton" }),
    );
    expect(mockOnSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ excluded_teams: [2, 17] }),
    );
    expect(mockOnSensitivityCheck).toHaveBeenLastCalledWith(
      expect.objectContaining({ excluded_teams: [2, 17] }),
    );

    await user.click(screen.getByLabelText("Remove Arsenal"));
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(mockOnSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ excluded_teams: [17] }),
    );
  });

  it("shows a disabled loading button during sensitivity analysis", () => {
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={0}
        onSubmit={mockOnSubmit}
        onSensitivityCheck={mockOnSensitivityCheck}
        isSensitivityLoading
      />,
      { wrapper: ThemeWrapper },
    );

    const button = screen.getByRole("button", {
      name: "solverForm.sensitivityLoading",
    });
    expect(button).toBeDisabled();
    expect(mockOnSensitivityCheck).not.toHaveBeenCalled();
  });

  it("submits zero transfer caps and a manually entered league ID", async () => {
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={0}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.transferLimitsTitle/,
      }),
    );
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "solverForm.manualLeagueId" }),
    );
    await user.type(screen.getByLabelText("solverForm.leagueId"), "123456");
    fireEvent.change(screen.getByLabelText("solverForm.differentialWeight"), {
      target: { value: "0.2" },
    });
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{ArrowDown}{Enter}");
    fireEvent.change(await screen.findByTestId("max-transfers-1"), {
      target: { value: "0" },
    });
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );

    expect(localStorage.getItem("miniLeagueId")).toBe("123456");
    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        mini_league_id: 123456,
        differential_weight: 0.2,
        max_transfers_per_gw: { 1: 0 },
      }),
    );
  });

  it("restores the submitted setup after remounting", async () => {
    const user = userEvent.setup();
    const chipStatus = Object.fromEntries(
      ["wildcard", "freehit", "bboost", "3xc"].map((chip) => [
        chip,
        { available_first_half: true, available_second_half: true },
      ]),
    );
    const form = (
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        chipStatus={chipStatus}
        onSubmit={mockOnSubmit}
      />
    );
    const { unmount } = render(form, { wrapper: ThemeWrapper });

    await user.type(screen.getByLabelText("solverForm.planName"), "My plan");
    await user.click(screen.getByLabelText("solverForm.gameweeks"));
    await user.keyboard("{ArrowDown}{Enter}");
    await user.selectOptions(
      document.getElementById("planned-chip-5"),
      "wildcard",
    );
    await user.click(
      screen.getByRole("checkbox", { name: "solverForm.useXminsOverrides" }),
    );
    await user.click(
      screen.getByRole("button", { name: /solverForm.transferLimitsTitle/ }),
    );
    fireEvent.change(screen.getByTestId("max-transfers-5"), {
      target: { value: "0" },
    });
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    await user.selectOptions(
      screen.getByLabelText("solverForm.leagueId"),
      "456",
    );
    fireEvent.change(screen.getByLabelText("solverForm.differentialWeight"), {
      target: { value: "0.2" },
    });
    fireEvent.change(screen.getByLabelText("solverForm.differentialTopN"), {
      target: { value: "3" },
    });
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.playerRequirementsTitle/,
      }),
    );
    await user.click(screen.getByText("solverForm.mustHavePlaceholder"));
    await user.click(screen.getByText("Player A"));
    await user.click(screen.getByText("solverForm.avoidPlaceholder"));
    await user.click(screen.getByText("Player B"));
    await user.click(screen.getByLabelText("solverForm.avoidTeams"));
    await user.click(screen.getByText("Chelsea"));
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    unmount();

    render(form, { wrapper: ThemeWrapper });
    expect(screen.getByLabelText("solverForm.planName")).toHaveValue("My plan");
    expect(document.getElementById("planned-chip-6")).toBeInTheDocument();
    expect(document.getElementById("planned-chip-5")).toHaveValue("wildcard");
    expect(
      screen.getByRole("checkbox", { name: "solverForm.useXminsOverrides" }),
    ).not.toBeChecked();
    await user.click(
      screen.getByRole("button", { name: /solverForm.transferLimitsTitle/ }),
    );
    expect(screen.getByTestId("max-transfers-5")).toHaveValue(0);
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.miniLeagueStrategyTitle/,
      }),
    );
    expect(screen.getByLabelText("solverForm.leagueId")).toHaveValue("456");
    expect(screen.getByLabelText("solverForm.differentialWeight")).toHaveValue(
      0.2,
    );
    expect(screen.getByLabelText("solverForm.differentialTopN")).toHaveValue(3);
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.playerRequirementsTitle/,
      }),
    );
    expect(screen.getByText("Player A")).toBeInTheDocument();
    expect(screen.getByText("Player B")).toBeInTheDocument();
    expect(screen.getByText("Chelsea")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(mockOnSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        weeks: 2,
        must_have: [0],
        cant_have: [1],
        excluded_teams: [17],
        planned_chips: { 5: "wildcard" },
        max_transfers_per_gw: { 5: 0 },
        differential_weight: 0.2,
        mini_league_top_n: 3,
        mini_league_id: 456,
        use_xmins_overrides: false,
      }),
    );
  });

  it("falls back to defaults for corrupt saved JSON", () => {
    localStorage.setItem("minifpl_solver_last_setup_v1", "{invalid");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );
    expect(screen.getByLabelText("solverForm.planName")).toHaveValue("");
    expect(
      screen.getByRole("checkbox", { name: "solverForm.useXminsOverrides" }),
    ).toBeChecked();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("discards only gameweek settings outside the current horizon", async () => {
    localStorage.setItem(
      "minifpl_solver_last_setup_v1",
      JSON.stringify({
        values: {
          planName: "Saved plan",
          gameweeks: { label: "5", value: "5" },
          max_transfers_per_gw: { 36: 0, 37: 1, 38: 2, 39: 3 },
        },
        plannedChips: {
          36: "freehit",
          37: "wildcard",
          38: "bboost",
          39: "3xc",
        },
      }),
    );
    const user = userEvent.setup();
    render(
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={36}
        onSubmit={mockOnSubmit}
      />,
      { wrapper: ThemeWrapper },
    );
    expect(screen.getByLabelText("solverForm.planName")).toHaveValue(
      "Saved plan",
    );
    expect(document.getElementById("planned-chip-38")).toBeInTheDocument();
    expect(document.getElementById("planned-chip-37")).toHaveValue("wildcard");
    expect(document.getElementById("planned-chip-38")).toHaveValue("bboost");
    await user.click(
      screen.getByRole("button", { name: /solverForm.transferLimitsTitle/ }),
    );
    expect(screen.getByTestId("max-transfers-37")).toHaveValue(1);
    expect(screen.getByTestId("max-transfers-38")).toHaveValue(2);
    await user.click(
      screen.getByRole("button", { name: "solverForm.submitButton" }),
    );
    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        planned_chips: { 37: "wildcard", 38: "bboost" },
        max_transfers_per_gw: { 37: 1, 38: 2 },
      }),
    );
  });

  it("resets the form and removes the saved setup", async () => {
    localStorage.setItem(
      "minifpl_solver_last_setup_v1",
      JSON.stringify({
        values: {
          planName: "Saved plan",
          gameweeks: { label: "1", value: "1" },
          use_xmins_overrides: false,
          playersToKeep: [{ label: "Player A", value: "1" }],
        },
        plannedChips: { 5: "wildcard" },
      }),
    );
    const user = userEvent.setup();
    const form = (
      <SolverForm
        freeTransfers={2}
        budget={100}
        teamId={123}
        teamName="Test Team"
        lastUpdate={4}
        onSubmit={mockOnSubmit}
      />
    );
    const { unmount } = render(form, { wrapper: ThemeWrapper });
    await user.click(
      screen.getByRole("button", { name: "solverForm.resetSettings" }),
    );
    expect(localStorage.getItem("minifpl_solver_last_setup_v1")).toBeNull();
    expect(screen.getByLabelText("solverForm.planName")).toHaveValue("");
    expect(
      screen.getByRole("checkbox", { name: "solverForm.useXminsOverrides" }),
    ).toBeChecked();
    expect(document.getElementById("planned-chip-5")).not.toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
    unmount();
    render(form, { wrapper: ThemeWrapper });
    expect(screen.getByLabelText("solverForm.planName")).toHaveValue("");
    await user.click(
      screen.getByRole("button", {
        name: /solverForm.playerRequirementsTitle/,
      }),
    );
    expect(screen.queryByText("Player A")).not.toBeInTheDocument();
  });
});
