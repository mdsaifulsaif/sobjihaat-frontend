// "cart এ উড়ে যাওয়া" animation এর হিসাব — DOM ছাড়া, তাই test করা যায়
export type Point = { x: number; y: number };
export type Box = { left: number; top: number; width: number; height: number };

export const FLY_SIZE = 56;

// ক্লিকের জায়গা থেকে cart পর্যন্ত বাঁকা পথ: মাঝখানে একটু উপরে উঠে, ছোট হতে হতে cart এ ঢোকে
export const flightKeyframes = (from: Point, to: Point): Keyframe[] => {
  const half = FLY_SIZE / 2;
  const lift = Math.min(160, Math.max(60, Math.abs(to.x - from.x) * 0.25));
  const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
  const at = (p: Point, scale: number, opacity = 1): Keyframe => ({
    transform: `translate(${Math.round(p.x - half)}px, ${Math.round(p.y - half)}px) scale(${scale})`,
    opacity,
  });
  return [
    { ...at(from, 0.6), offset: 0 },
    { ...at(from, 1.1), offset: 0.15 },
    { ...at(mid, 0.85), offset: 0.55 },
    { ...at(to, 0.25, 0.6), offset: 1 },
  ];
};

// cart কোথায়: যেটা স্ক্রিনে দেখা যাচ্ছে তার মধ্যে আগেরটা (header → পাশের cart → নিচের বার)
export const pickTarget = (boxes: (Box | null)[], viewport: { width: number; height: number }) =>
  boxes.findIndex(
    (b) => !!b && b.width > 0 && b.height > 0 && b.top + b.height > 0 && b.left + b.width > 0 && b.top < viewport.height && b.left < viewport.width,
  );

export const center = (b: Box): Point => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });
