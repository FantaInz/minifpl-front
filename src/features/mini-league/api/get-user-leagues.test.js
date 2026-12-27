import { describe, expect, it, vi } from "vitest";

import { getUserLeagues } from "./get-user-leagues";
import { api } from "@/lib/api-client";

vi.mock("@/lib/api-client", () => ({
  api: {
    get: vi.fn(),
  },
}));

describe("getUserLeagues", () => {
  it("requests private leagues for the given FPL entry", async () => {
    api.get.mockResolvedValue([{ id: 22203, name: "My League" }]);

    await expect(getUserLeagues(123)).resolves.toEqual([
      { id: 22203, name: "My League" },
    ]);
    expect(api.get).toHaveBeenCalledWith("/api/mini-league/user/123/leagues", {
      params: { private_only: true },
    });
  });
});
