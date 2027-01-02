// Offer (campaign) page: বাকি সময়ের লেখা, ছাড়ের badge আর CSS class এর নাম অন্য section এর সাথে না মেলা
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { offerBadge, timeLeft } from "../src/components/offers/types";

const root = path.resolve(__dirname, "..");
const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
const view = readFileSync(path.join(root, "src/components/offers/OfferView.tsx"), "utf8");

describe("offer page", () => {
  it("বাকি সময় মানুষের মতো করে লেখে", () => {
    const now = Date.UTC(2027, 0, 1, 0, 0);
    const at = (min: number) => new Date(now + min * 60_000).toISOString();
    expect(timeLeft(at(2 * 1440 + 4 * 60), now)).toBe("2 days 4 hrs");
    expect(timeLeft(at(1440), now)).toBe("1 day");
    expect(timeLeft(at(200), now)).toBe("3 hrs 20 min");
    expect(timeLeft(at(0.5), now)).toBe("1 min");
    expect(timeLeft(at(-5), now)).toBe("");
  });

  it("ছাড়ের badge", () => {
    expect(offerBadge({ discountType: "percent", discountValue: 20 })).toBe("20% off");
    expect(offerBadge({ discountType: "fixed", discountValue: 15 })).toBe("৳15 off");
  });

  it("শুধু এই offer এর product আনে, বেশি ছাড় আগে", () => {
    expect(view).toMatch(/campaign: campaign\._id/);
    expect(view).toMatch(/sort: "-discount"/);
  });

  it("home এর Offers card (.mm-offer) এর class ব্যবহার করে না", () => {
    const classes = [...view.matchAll(/className=\{?[`"]([^`"]+)[`"]/g)].flatMap((m) => m[1].split(/\s+/));
    expect(classes.some((c) => c.startsWith("mm-offer"))).toBe(false);
    expect(css).toMatch(/\.mm-camp-hero\s*\{/);
  });
});
