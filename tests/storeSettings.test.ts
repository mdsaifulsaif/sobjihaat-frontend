// server না পেলে বা খালি field এলে default store info থাকে — page ভাঙে না
import { describe, expect, it, vi } from "vitest";

const serverFetch = vi.fn();
vi.mock("../src/services/api", () => ({ serverFetch: (...a: unknown[]) => serverFetch(...a) }));
vi.mock("../src/components/providers/StoreSettingsProvider", () => ({
  DEFAULT_STORE_SETTINGS: {
    siteName: "Shop",
    phone: "01700-000000",
    email: "a@b.co",
    socialLinks: { facebook: "", instagram: "", youtube: "", tiktok: "" },
  },
}));

import { getStoreSettings } from "../src/services/storeSettings";

describe("getStoreSettings", () => {
  it("server না পেলে default", async () => {
    serverFetch.mockResolvedValueOnce(null);
    expect((await getStoreSettings()).phone).toBe("01700-000000");
  });

  it("null/খালি field default ছাপিয়ে যায় না, আসল মান থাকে", async () => {
    serverFetch.mockResolvedValueOnce({ data: { phone: null, email: "", siteName: "MojutMart" } });
    const s = await getStoreSettings();
    expect(s.phone).toBe("01700-000000");
    expect(s.email).toBe("a@b.co");
    expect(s.siteName).toBe("MojutMart");
  });
});
