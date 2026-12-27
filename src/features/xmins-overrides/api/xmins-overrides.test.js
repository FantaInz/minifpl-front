import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/api-client";
import {
  clearXminsOverrides,
  deleteXminsOverride,
  getXminsOverrides,
  upsertXminsOverride,
} from "./xmins-overrides";

vi.mock("@/lib/api-client", () => ({
  api: {
    delete: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
  },
}));

describe("xMins overrides API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses the admin CRUD endpoints and expected request payload", async () => {
    api.get.mockResolvedValue([]);
    api.put.mockResolvedValue({ id: 1 });
    api.delete.mockResolvedValue({ deleted: true });

    await getXminsOverrides();
    await upsertXminsOverride({
      playerId: 12,
      override_mins: 60,
      scope: "all_gws",
      note: "returning",
    });
    await deleteXminsOverride(12);
    await clearXminsOverrides();

    expect(api.get).toHaveBeenCalledWith("/api/admin/xmins-overrides");
    expect(api.put).toHaveBeenCalledWith("/api/admin/xmins-overrides/12", {
      override_mins: 60,
      scope: "all_gws",
      note: "returning",
    });
    expect(api.delete).toHaveBeenNthCalledWith(
      1,
      "/api/admin/xmins-overrides/12",
    );
    expect(api.delete).toHaveBeenNthCalledWith(2, "/api/admin/xmins-overrides");
  });
});
