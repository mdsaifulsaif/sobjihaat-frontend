// ✅ একই checkout এর জন্য একটাই key — double click, দুই tab, বা timeout এর পর আবার চাপলে
// backend একই key দেখে নতুন order না বানিয়ে আগের order টাই ফেরত দেয়।
// order এর জিনিস/ঠিকানা বদলালে বা ৩০ মিনিট পার হলে নতুন key।
const STORE_KEY = "mm-checkout-key";
const MAX_AGE_MS = 30 * 60 * 1000;

const fingerprint = (data: unknown) => {
  const text = JSON.stringify(data);
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return String(h >>> 0);
};

const newKey = () =>
  `co_${(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9]/g, "")}`.slice(0, 64);

export const getCheckoutKey = (orderData: unknown): string => {
  const fp = fingerprint(orderData);
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if (saved && saved.fp === fp && Date.now() - saved.at < MAX_AGE_MS && typeof saved.key === "string") {
      return saved.key;
    }
    const key = newKey();
    localStorage.setItem(STORE_KEY, JSON.stringify({ key, fp, at: Date.now() }));
    return key;
  } catch {
    return newKey();
  }
};

export const clearCheckoutKey = () => {
  try {
    localStorage.removeItem(STORE_KEY);
  } catch {
    // private mode ইত্যাদি — কিছু করার নেই
  }
};
