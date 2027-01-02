// একই checkout এ একই key; কিছু বদলালে, সফল হলে বা ৩০ মিনিট পর নতুন key
import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearCheckoutKey, getCheckoutKey } from "../src/lib/checkoutKey";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  vi.useRealTimers();
});

const order = { items: [{ productID: "p1", quantity: 2 }], paymentMethod: "cod" };

describe("checkout key", () => {
  it("একই order আবার পাঠালে একই key (backend এর নিয়মে মেলে)", () => {
    const a = getCheckoutKey(order);
    expect(a).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(getCheckoutKey({ ...order })).toBe(a);
  });

  it("order বদলালে নতুন key", () => {
    const a = getCheckoutKey(order);
    expect(getCheckoutKey({ ...order, paymentMethod: "online" })).not.toBe(a);
  });

  it("order সফল হলে key মুছে যায় — পরে একই জিনিস আবার order করা যায়", () => {
    const a = getCheckoutKey(order);
    clearCheckoutKey();
    expect(getCheckoutKey(order)).not.toBe(a);
  });

  it("৩০ মিনিট পর পুরোনো key আর ব্যবহার হয় না", () => {
    vi.useFakeTimers();
    const a = getCheckoutKey(order);
    vi.advanceTimersByTime(31 * 60 * 1000);
    expect(getCheckoutKey(order)).not.toBe(a);
  });
});
