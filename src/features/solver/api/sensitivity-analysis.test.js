import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockPost } = vi.hoisted(() => ({
  mockPost: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  api: { post: mockPost },
}));

import { runSensitivityAnalysis } from "./sensitivity-analysis";

describe("runSensitivityAnalysis", () => {
  beforeEach(() => {
    mockPost.mockReset();
  });

  it("posts the constraints and returns the sensitivity result", async () => {
    const payload = {
      weeks: 2,
      must_have: [1],
      cant_have: [],
      use_xmins_overrides: false,
      n_runs: 12,
      noise_pct: 0.12,
      seed: 42,
    };
    const result = { n_runs: 12, captain_stability: [] };
    mockPost.mockResolvedValue(result);

    await expect(runSensitivityAnalysis(payload)).resolves.toBe(result);
    expect(mockPost).toHaveBeenCalledWith(
      "/api/algorithm/sensitivity",
      payload,
    );
  });

  it("returns an API error message without throwing from the view", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockPost.mockRejectedValue({
      response: { data: { detail: "Optimization failed" } },
      message: "Request failed",
    });

    await expect(runSensitivityAnalysis({ weeks: 2 })).rejects.toThrow(
      "Optimization failed",
    );

    vi.restoreAllMocks();
  });
});
