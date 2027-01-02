export interface OfferCampaign {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  startsAt: string;
  endsAt: string;
  state: "scheduled" | "running";
}

export const offerBadge = (c: Pick<OfferCampaign, "discountType" | "discountValue">) =>
  c.discountType === "percent" ? `${c.discountValue}% off` : `৳${c.discountValue} off`;

// "2 days 4 hrs" / "3 hrs 20 min" / "12 min"
export const timeLeft = (to: string, now = Date.now()) => {
  const ms = new Date(to).getTime() - now;
  if (ms <= 0) return "";
  const min = Math.floor(ms / 60_000);
  const days = Math.floor(min / 1440);
  const hrs = Math.floor((min % 1440) / 60);
  const mins = min % 60;
  if (days) return `${days} ${days === 1 ? "day" : "days"}${hrs ? ` ${hrs} hrs` : ""}`;
  if (hrs) return `${hrs} hrs${mins ? ` ${mins} min` : ""}`;
  return `${Math.max(1, mins)} min`;
};
