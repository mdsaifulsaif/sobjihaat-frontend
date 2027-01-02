"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { Minus, Plus, Trash2, X } from "lucide-react";
import MmSelect from "@/components/shared/MmSelect";
import { useGetMeQuery } from "@/redux/api/authApi";
import { useRequestCustomPlanMutation } from "@/redux/api/subscriptionApi";
import { bump, itemsToSend, startItems, type PlanItem } from "./customPlanItems";

type Plan = { _id: string; name: string; rawItems?: unknown };

// খোলার সময়ই mount হয় (parent এ open হলে render), তাই state নতুন করে শুরু
export default function CustomPlanModal({ onClose, plans, startPlan }: { onClose: () => void; plans: Plan[]; startPlan?: string }) {
  const { status } = useSession();
  const { data: me } = useGetMeQuery(undefined, { skip: status !== "authenticated" });
  const [send, { isLoading }] = useRequestCustomPlanMutation();

  // বাছা plan এর item দিয়ে শুরু
  const first = plans.find((p) => p._id === startPlan) || plans[0];
  const [base, setBase] = useState(first?._id || "");
  const [items, setItems] = useState<PlanItem[]>(() => startItems(first?.rawItems));
  const [newItem, setNewItem] = useState<PlanItem>({ itemName: "", quantity: "" });
  // login থাকলে profile থেকে — customer নিজে লিখলে সেটাই
  const u = me?.data;
  const [nameInput, setName] = useState<string | null>(null);
  const [phoneInput, setPhone] = useState<string | null>(null);
  const [addressInput, setAddress] = useState<string | null>(null);
  const name = nameInput ?? (u ? u.fullName || `${u.firstName || ""} ${u.lastName || ""}`.trim() : "");
  const phone = phoneInput ?? (u?.phoneNumber || "");
  const address = addressInput ?? (u?.shippingAddress?.addressLine || "");
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);

  const pickBase = (id: string) => {
    setBase(id);
    setItems(startItems(plans.find((p) => p._id === id)?.rawItems));
  };
  const setItem = (index: number, patch: Partial<PlanItem>) =>
    setItems((list) => list.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  const addItem = () => {
    if (!newItem.itemName.trim()) return;
    setItems((list) => [...list, newItem]);
    setNewItem({ itemName: "", quantity: "" });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = itemsToSend(items);
    if (!list.length) return toast.error("অন্তত একটা জিনিস রাখুন");
    try {
      await send({ customerName: name.trim(), customerPhone: phone.trim(), deliveryAddress: address.trim(), basePackage: base, items: list, note: note.trim() }).unwrap();
      setDone(true);
    } catch (err) {
      toast.error((err as { data?: { message?: string } })?.data?.message || "পাঠানো যায়নি, আবার চেষ্টা করুন");
    }
  };

  return (
    <div className="mm-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="custom-plan-title" className="mm-dialog" style={{ maxWidth: 620, marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, padding: "26px 28px 18px", borderBottom: "1px solid var(--mm-line)" }}>
          <div>
            <div className="mm-eyebrow">কাস্টম প্ল্যান</div>
            <h2 id="custom-plan-title" className="mm-serif" style={{ fontSize: 26, fontWeight: 600, margin: "6px 0 0" }}>নিজের মতো প্ল্যান বানান</h2>
            <p className="mm-cap" style={{ fontSize: 14, margin: "4px 0 0" }}>যা লাগে রাখুন, যা লাগে না বাদ দিন। আমরা ফোন করে দাম জানিয়ে দেব।</p>
          </div>
          <button type="button" className="mm-circle" onClick={onClose} aria-label="Close">
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        {done ? (
          <div style={{ padding: "36px 28px", textAlign: "center" }}>
            <div className="mm-serif" style={{ fontSize: 24, fontWeight: 600 }}>ধন্যবাদ! অনুরোধ পেয়েছি</div>
            <p className="mm-cap" style={{ margin: "10px 0 24px" }}>শীঘ্রই আমরা {phone} নম্বরে ফোন করে আপনার প্ল্যান আর দাম ঠিক করে দেব।</p>
            <button type="button" className="mm-btn mm-btn-d" onClick={onClose}>ঠিক আছে</button>
          </div>
        ) : (
          <form onSubmit={submit} style={{ padding: "22px 28px 28px", display: "grid", gap: 18 }}>
            {plans.length > 1 && (
              <div>
                <span className="mm-label">কোন প্ল্যান থেকে শুরু করবেন?</span>
                <MmSelect ariaLabel="Start from plan" value={base} onChange={pickBase} options={plans.map((p) => ({ value: p._id, label: p.name }))} />
              </div>
            )}

            <div>
              <span className="mm-label">জিনিসপত্র</span>
              <div style={{ display: "grid", gap: 8 }}>
                {items.map((it, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input className="mm-field" aria-label="Item" value={it.itemName} onChange={(e) => setItem(i, { itemName: e.target.value })} style={{ flex: "1 1 auto", minWidth: 0 }} />
                    <div className="mm-step">
                      <button type="button" aria-label="কম" onClick={() => setItem(i, { quantity: bump(it.quantity, -1) })}><Minus className="w-4 h-4" /></button>
                      <input aria-label="পরিমাণ" value={it.quantity} onChange={(e) => setItem(i, { quantity: e.target.value })} placeholder="১টি" style={{ width: 86, border: 0, background: "none", textAlign: "center", font: "inherit", fontSize: 14 }} />
                      <button type="button" aria-label="বেশি" onClick={() => setItem(i, { quantity: bump(it.quantity, 1) })}><Plus className="w-4 h-4" /></button>
                    </div>
                    <button type="button" className="mm-del" aria-label="বাদ দিন" onClick={() => setItems((list) => list.filter((_, k) => k !== i))}><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
                <div style={{ display: "flex", gap: 8 }}>
                  <input className="mm-field" placeholder="আর কিছু লাগবে? যেমন: ডিটারজেন্ট" value={newItem.itemName} onChange={(e) => setNewItem({ ...newItem, itemName: e.target.value })} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem())} style={{ flex: "1 1 auto", minWidth: 0 }} />
                  <input className="mm-field" placeholder="পরিমাণ" value={newItem.quantity} onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem())} style={{ width: 110, flex: "none" }} />
                  <button type="button" className="mm-btn" onClick={addItem} style={{ flex: "none" }}>যোগ</button>
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              <div>
                <label htmlFor="cp-name" className="mm-label">নাম <span style={{ color: "var(--mm-rust)" }}>*</span></label>
                <input id="cp-name" className="mm-field" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label htmlFor="cp-phone" className="mm-label">ফোন <span style={{ color: "var(--mm-rust)" }}>*</span></label>
                <input id="cp-phone" className="mm-field" required inputMode="tel" placeholder="01XXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div>
              <label htmlFor="cp-address" className="mm-label">ঠিকানা <span style={{ color: "var(--mm-rust)" }}>*</span></label>
              <input id="cp-address" className="mm-field" required value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div>
              <label htmlFor="cp-note" className="mm-label">আর কিছু বলবেন?</label>
              <textarea id="cp-note" className="mm-field" rows={2} style={{ resize: "none" }} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
            </div>

            <button type="submit" className="mm-btn mm-btn-d" disabled={isLoading} style={{ width: "100%" }}>
              {isLoading ? "পাঠানো হচ্ছে…" : "অনুরোধ পাঠান"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
