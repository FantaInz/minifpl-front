import React from "react";
import userEvent from "@testing-library/user-event";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SearchForm from "./search-form";
import ThemeWrapper from "@/testing/theme-wrapper";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key, options) => (options?.count ? `${key}-${options.count}` : key),
    i18n: {
      on: vi.fn(),
      off: vi.fn(),
    },
  }),
}));

const mockOnSubmit = vi.fn();

describe("SearchForm", () => {
  const maxWeek = 38;

  beforeEach(() => {
    localStorage.clear();
    mockOnSubmit.mockClear();
  });

  it("renders the search form with default values", () => {
    render(
      <SearchForm
        maxWeek={maxWeek}
        nextGameweek={19}
        onSubmit={mockOnSubmit}
      />,
      {
        wrapper: ThemeWrapper,
      },
    );

    expect(
      screen.getByPlaceholderText("searchForm.placeholders.searchPlayers"),
    ).toBeInTheDocument();
    expect(screen.getByText("searchForm.labels.minPrice")).toBeInTheDocument();
    expect(screen.getByText("searchForm.labels.maxPrice")).toBeInTheDocument();
    expect(
      screen.getByText("searchForm.labels.enableSorting"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "searchForm.buttons.search" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "searchForm.buttons.reset" }),
    ).toBeInTheDocument();
  });

  it("submits the form with range total sorting by default", async () => {
    render(
      <SearchForm
        maxWeek={maxWeek}
        nextGameweek={19}
        onSubmit={mockOnSubmit}
      />,
      {
        wrapper: ThemeWrapper,
      },
    );

    const searchInput = screen.getByPlaceholderText(
      "searchForm.placeholders.searchPlayers",
    );
    const submitButton = screen.getByRole("button", {
      name: "searchForm.buttons.search",
    });

    await userEvent.type(searchInput, "Harry Kane");
    await userEvent.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Harry Kane",
          sort_by: "total_predicted_points",
          sort_order: "desc",
          SortPoints: null,
        }),
      );
    });
  });

  it("resets the form and clears localStorage", async () => {
    render(
      <SearchForm
        maxWeek={maxWeek}
        nextGameweek={19}
        onSubmit={mockOnSubmit}
      />,
      {
        wrapper: ThemeWrapper,
      },
    );

    const searchInput = screen.getByPlaceholderText(
      "searchForm.placeholders.searchPlayers",
    );
    const resetButton = screen.getByRole("button", {
      name: "searchForm.buttons.reset",
    });

    await userEvent.type(searchInput, "Harry Kane");
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(localStorage.getItem("searchForm")).toBeNull();
      expect(searchInput).toHaveValue("");
    });
  });

  it("allows restoring saved filters without applying them to the initial search", async () => {
    localStorage.setItem(
      "searchForm",
      JSON.stringify({ searchQuery: "Saved" }),
    );
    render(
      <SearchForm maxWeek={38} nextGameweek={19} onSubmit={mockOnSubmit} />,
      { wrapper: ThemeWrapper },
    );
    const input = screen.getByPlaceholderText(
      "searchForm.placeholders.searchPlayers",
    );
    expect(input).toHaveValue("");
    await userEvent.click(
      screen.getByRole("button", { name: "searchForm.buttons.restore" }),
    );
    expect(input).toHaveValue("Saved");
  });

  it("enables sorting options when checked", async () => {
    render(
      <SearchForm
        maxWeek={maxWeek}
        nextGameweek={19}
        onSubmit={mockOnSubmit}
      />,
      {
        wrapper: ThemeWrapper,
      },
    );

    const sortCheckbox = screen
      .getByText("searchForm.labels.enableSorting")
      .closest("label");
    expect(sortCheckbox).toBeInTheDocument();

    const enableSortingInput = sortCheckbox.querySelector(
      "input[type='checkbox']",
    );
    expect(enableSortingInput).toBeChecked();

    const sortBySelect = screen.getByText(
      "searchForm.labels.sortBy",
    ).nextElementSibling;
    expect(sortBySelect).toBeInTheDocument();
  });

  it("switches between value, a single gameweek and range total", async () => {
    render(
      <SearchForm
        maxWeek={maxWeek}
        nextGameweek={19}
        onSubmit={mockOnSubmit}
      />,
      {
        wrapper: ThemeWrapper,
      },
    );

    await userEvent.click(
      screen.getByText("searchForm.sortOptions.expectedPoints"),
    );
    await userEvent.click(screen.getByText("searchForm.sortOptions.value"));
    await userEvent.click(
      screen.getByRole("button", { name: "searchForm.buttons.search" }),
    );
    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        sort_by: "points_per_million",
        SortPoints: null,
      }),
    );
    await userEvent.click(screen.getByText("searchForm.sortOptions.value"));
    await userEvent.click(
      screen.getByText("searchForm.sortOptions.expectedPoints"),
    );
    await userEvent.click(screen.getByText("searchForm.sumRange"));
    await userEvent.click(screen.getByText("searchForm.gameweek-20"));
    await userEvent.click(
      screen.getByRole("button", { name: "searchForm.buttons.search" }),
    );
    expect(mockOnSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sort_by: null,
        SortPoints: { gameweek: "20", order: "desc", expected: true },
      }),
    );
    await userEvent.click(screen.getByText("searchForm.gameweek-20"));
    await userEvent.click(screen.getByText("searchForm.sumRange"));
    await userEvent.click(
      screen.getByRole("button", { name: "searchForm.buttons.search" }),
    );
    expect(mockOnSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sort_by: "total_predicted_points",
        SortPoints: null,
      }),
    );
  });

  it("requires a manual gameweek when the next gameweek is unavailable", async () => {
    render(<SearchForm maxWeek={38} onSubmit={mockOnSubmit} />, {
      wrapper: ThemeWrapper,
    });
    await userEvent.click(
      screen.getByRole("button", { name: "searchForm.buttons.search" }),
    );
    expect(
      await screen.findByText("searchForm.gameweekRequired"),
    ).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });
});
