import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import XMinsOverridesPage from "./xmins-overrides";
import { usePlayers } from "@/features/search/api/search-players";
import {
  useClearXminsOverrides,
  useDeleteXminsOverride,
  useUpsertXminsOverride,
  useXminsOverrides,
} from "@/features/xmins-overrides/api/xmins-overrides";
import ThemeWrapper from "@/testing/theme-wrapper";

vi.mock("@/features/search/api/search-players");
vi.mock("@/features/xmins-overrides/api/xmins-overrides", () => ({
  useClearXminsOverrides: vi.fn(),
  useDeleteXminsOverride: vi.fn(),
  useUpsertXminsOverride: vi.fn(),
  useXminsOverrides: vi.fn(),
}));

describe("XMinsOverridesPage", () => {
  const clearMutate = vi.fn();
  const deleteMutate = vi.fn();
  const saveMutate = vi.fn();

  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
    usePlayers.mockReturnValue({
      data: {
        players: [
          {
            id: 12,
            name: "Player Twelve",
            team: { name: "Team A" },
            position: "Forward",
          },
        ],
      },
      isLoading: false,
      error: null,
    });
    useXminsOverrides.mockReturnValue({
      data: [
        {
          id: 4,
          player_id: 12,
          player_name: "Player Twelve",
          team_name: "Team A",
          gameweek: 8,
          override_mins: 60,
          scope: "next_gw",
          note: "returning",
        },
      ],
      isLoading: false,
      error: null,
    });
    useUpsertXminsOverride.mockReturnValue({
      mutate: saveMutate,
      isPending: false,
      error: null,
    });
    useDeleteXminsOverride.mockReturnValue({
      mutate: deleteMutate,
      isPending: false,
      error: null,
    });
    useClearXminsOverrides.mockReturnValue({
      mutate: clearMutate,
      isPending: false,
      error: null,
    });
  });

  it("shows active override details and deletes an individual override", () => {
    render(<XMinsOverridesPage />, { wrapper: ThemeWrapper });

    expect(screen.getByText("Player Twelve")).toBeInTheDocument();
    expect(screen.getByText("60'")).toBeInTheDocument();
    expect(screen.getByText("returning")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "xminsOverrides.deletePlayer",
      }),
    );
    expect(deleteMutate).toHaveBeenCalledWith(12);
  });

  it("confirms before clearing the current gameweek", () => {
    vi.stubGlobal(
      "confirm",
      vi.fn(() => true),
    );
    render(<XMinsOverridesPage />, { wrapper: ThemeWrapper });

    fireEvent.click(
      screen.getByRole("button", { name: "xminsOverrides.clearAll" }),
    );

    expect(window.confirm).toHaveBeenCalled();
    expect(clearMutate).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("submits a selected player with adjusted minutes, scope, and note", async () => {
    const user = userEvent.setup();
    render(<XMinsOverridesPage />, { wrapper: ThemeWrapper });

    const playerSelect = screen.getByRole("combobox", {
      name: "xminsOverrides.player",
    });
    await user.type(playerSelect, "Player Twelve");
    await user.click(screen.getByText("Player Twelve · Team A · Forward"));
    await user.click(
      screen.getByRole("button", { name: "xminsOverrides.quickReturn" }),
    );
    fireEvent.change(screen.getByLabelText("xminsOverrides.scope"), {
      target: { value: "all_gws" },
    });
    await user.clear(screen.getByLabelText("xminsOverrides.note"));
    await user.type(screen.getByLabelText("xminsOverrides.note"), "returning");
    await user.click(
      screen.getByRole("button", { name: "xminsOverrides.save" }),
    );

    expect(saveMutate).toHaveBeenCalledWith(
      {
        playerId: "12",
        override_mins: 60,
        scope: "all_gws",
        note: "returning",
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it("loads an existing correction into the form for editing", async () => {
    const user = userEvent.setup();
    render(<XMinsOverridesPage />, { wrapper: ThemeWrapper });

    const playerSelect = screen.getByRole("combobox", {
      name: "xminsOverrides.player",
    });
    await user.type(playerSelect, "Player Twelve");
    await user.click(screen.getByText("Player Twelve · Team A · Forward"));

    expect(screen.getByLabelText("xminsOverrides.minutes")).toHaveValue(60);
    expect(screen.getByLabelText("xminsOverrides.scope")).toHaveValue(
      "next_gw",
    );
    expect(screen.getByLabelText("xminsOverrides.note")).toHaveValue(
      "returning",
    );
  });

  it("shows loading and API error states without removing the page", () => {
    useXminsOverrides.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    });
    const { rerender } = render(<XMinsOverridesPage />, {
      wrapper: ThemeWrapper,
    });

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("xminsOverrides.title")).toBeInTheDocument();

    useXminsOverrides.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error("backend unavailable"),
    });
    rerender(<XMinsOverridesPage />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("xminsOverrides.title")).toBeInTheDocument();
  });
});
