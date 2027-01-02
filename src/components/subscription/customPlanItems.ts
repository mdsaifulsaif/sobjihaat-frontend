// কাস্টম প্ল্যান: plan এর item থেকে শুরু, customer বাড়ায়/কমায়
export type PlanItem = { itemName: string; quantity: string };

// plan এর item (string বা {itemName, quantity}) → edit করার মতো list
export const startItems = (raw: unknown): PlanItem[] =>
  (Array.isArray(raw) ? raw : [])
    .map((it: string | { itemName?: unknown; quantity?: unknown; note?: unknown }) =>
      typeof it === "string"
        ? { itemName: it.trim(), quantity: "" }
        : {
            // brand/size (note) নামের সাথে, যাতে customer বোঝে কোনটা
            itemName: [String(it?.itemName ?? "").trim(), it?.note ? `(${String(it.note).trim()})` : ""].filter(Boolean).join(" "),
            quantity: String(it?.quantity ?? "").trim(),
          },
    )
    .filter((it) => it.itemName);

// পাঠানোর আগে ফাঁকা সারি বাদ
export const itemsToSend = (items: PlanItem[]): PlanItem[] =>
  items.map((it) => ({ itemName: it.itemName.trim(), quantity: it.quantity.trim() })).filter((it) => it.itemName);

// "৩টি" / "2 রোল" এর সংখ্যা বাড়ানো-কমানো (১ এর নিচে না); সংখ্যা না থাকলে বাড়ালে "২টি"
const BN = "০১২৩৪৫৬৭৮৯";
export const bump = (quantity: string, by: number) => {
  const match = quantity.match(/[0-9০-৯]+/);
  if (!match) return by > 0 ? "২টি" : quantity;
  const bangla = /[০-৯]/.test(match[0]);
  const n = Number([...match[0]].map((c) => (BN.includes(c) ? BN.indexOf(c) : c)).join("")) + by;
  if (n < 1) return quantity;
  const out = bangla ? String(n).replace(/[0-9]/g, (d) => BN[Number(d)]) : String(n);
  return quantity.replace(match[0], out);
};
