// API request এর নিয়ম: timeout, শুধু GET retry, 429/লোড ব্যর্থ হলে একটাই বার্তা, অদরকারি request বাতিল
import { beforeEach, describe, expect, it, vi } from "vitest";

const toastError = vi.fn();
vi.mock("react-hot-toast", () => ({ default: { error: (...a: unknown[]) => toastError(...a) } }));

import { cancelUnusedQueries, isTransientError, withNetworkPolicy } from "../src/redux/api/networkPolicy";

type Res = { data?: unknown; error?: { status: number | string; data?: unknown } };

const makeApi = (type: "query" | "mutation" = "query") =>
  ({ signal: new AbortController().signal, type }) as never;

const sequence = (...results: Res[]) => {
  const calls: unknown[] = [];
  const base = vi.fn(async (args: unknown) => {
    calls.push(args);
    return (results[Math.min(calls.length - 1, results.length - 1)] ?? {}) as never;
  });
  return { base, calls };
};

beforeEach(() => {
  toastError.mockReset();
  vi.stubGlobal("window", {});
  vi.stubGlobal("navigator", { onLine: true });
});

describe("withNetworkPolicy", () => {
  it("GET এ timeout ২০s, পাঠানোতে ৯০s বসায়", async () => {
    const { base, calls } = sequence({ data: 1 });
    const q = withNetworkPolicy(base as never);
    await q("/products", makeApi(), {});
    await q({ url: "/order/place-order", method: "POST", body: {} }, makeApi("mutation"), {});
    expect(calls[0]).toMatchObject({ url: "/products", timeout: 20_000 });
    expect(calls[1]).toMatchObject({ url: "/order/place-order", timeout: 90_000 });
  });

  it("GET net সমস্যায় আবার চেষ্টা করে সফল হয়", async () => {
    vi.useFakeTimers();
    const { base } = sequence({ error: { status: "FETCH_ERROR" } }, { error: { status: 503 } }, { data: "ok" });
    const p = withNetworkPolicy(base as never)("/products", makeApi(), {});
    await vi.runAllTimersAsync();
    expect(await p).toEqual({ data: "ok" });
    expect(base).toHaveBeenCalledTimes(3);
    expect(toastError).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("GET সর্বোচ্চ ২ বার retry করে, তারপর একটাই বার্তা", async () => {
    vi.useFakeTimers();
    const { base } = sequence({ error: { status: "TIMEOUT_ERROR" } });
    const p = withNetworkPolicy(base as never)("/products", makeApi(), {});
    await vi.runAllTimersAsync();
    await p;
    expect(base).toHaveBeenCalledTimes(3);
    expect(toastError).toHaveBeenCalledTimes(1);
    expect(toastError.mock.calls[0][1]).toEqual({ id: "load-failed" });
    vi.useRealTimers();
  });

  it("POST (order/payment) কখনো আপনা থেকে আবার যায় না", async () => {
    const { base } = sequence({ error: { status: "FETCH_ERROR" } });
    await withNetworkPolicy(base as never)({ url: "/order/place-order", method: "POST" }, makeApi("mutation"), {});
    expect(base).toHaveBeenCalledTimes(1);
  });

  it("400/401/403/404 এ retry হয় না", async () => {
    for (const status of [400, 401, 403, 404]) {
      const { base } = sequence({ error: { status } });
      await withNetworkPolicy(base as never)("/x", makeApi(), {});
      expect(base).toHaveBeenCalledTimes(1);
    }
    expect(toastError).not.toHaveBeenCalled();
  });

  it("offline হলে retry বা বার্তা নয় (নিচের bar দেখায়)", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    const { base } = sequence({ error: { status: "FETCH_ERROR" } });
    await withNetworkPolicy(base as never)("/x", makeApi(), {});
    expect(base).toHaveBeenCalledTimes(1);
    expect(toastError).not.toHaveBeenCalled();
  });

  it("429 এ server এর বার্তা একবারই দেখায়", async () => {
    const { base } = sequence({ error: { status: 429, data: { message: "Too many login attempts." } } });
    await withNetworkPolicy(base as never)({ url: "/auth/login", method: "POST" }, makeApi("mutation"), {});
    expect(toastError).toHaveBeenCalledWith("Too many login attempts.", { id: "rate-limit" });
    expect(base).toHaveBeenCalledTimes(1);
  });

  it("বাতিল (abort) হওয়া request এ retry বা বার্তা নয়", async () => {
    const ctrl = new AbortController();
    ctrl.abort();
    const { base } = sequence({ error: { status: "FETCH_ERROR" } });
    await withNetworkPolicy(base as never)("/x", { signal: ctrl.signal, type: "query" } as never, {});
    expect(base).toHaveBeenCalledTimes(1);
    expect(toastError).not.toHaveBeenCalled();
  });

  it("isTransientError শুধু net/timeout/5xx", () => {
    expect(isTransientError({ status: "FETCH_ERROR", error: "" } as never)).toBe(true);
    expect(isTransientError({ status: 502 } as never)).toBe(true);
    expect(isTransientError({ status: 404 } as never)).toBe(false);
    expect(isTransientError(undefined)).toBe(false);
  });
});

describe("cancelUnusedQueries", () => {
  it("যে চলমান request এর কোনো subscriber নেই শুধু সেটাই বাতিল", () => {
    const aborted: string[] = [];
    const state = {
      api: {
        queries: {
          a: { status: "pending", endpointName: "getProducts", originalArgs: 1 },
          b: { status: "pending", endpointName: "getSettings", originalArgs: undefined },
          c: { status: "fulfilled", endpointName: "getOld", originalArgs: 2 },
        },
        subscriptions: { b: { sub1: {} }, a: {} },
      },
    };
    const api = {
      reducerPath: "api",
      util: {
        getRunningQueryThunk: (name: string) => ({ abort: () => aborted.push(name) }),
      },
    };
    const store = { getState: () => state, dispatch: (x: unknown) => x };
    cancelUnusedQueries(store as never, api as never);
    expect(aborted).toEqual(["getProducts"]);
  });
});
