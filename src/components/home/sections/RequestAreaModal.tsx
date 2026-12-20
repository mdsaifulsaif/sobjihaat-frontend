"use client";

import React, { useState } from "react";
import { useCreateAreaRequestMutation } from "@/redux/api/areaRequestApi";
import toast from "react-hot-toast";

interface RequestAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RequestAreaModal({ isOpen, onClose }: RequestAreaModalProps) {
  const [createAreaRequest, { isLoading }] = useCreateAreaRequestMutation();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    areaName: "",
    city: "Barishal",
    district: "Barishal",
    notes: "",
  });

  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim() || !formData.areaName.trim()) {
      toast.error("Please fill in your name, phone number, and area name");
      return;
    }

    try {
      await createAreaRequest({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        areaName: formData.areaName.trim(),
        city: formData.city.trim() || "Barishal",
        district: formData.district.trim() || "Barishal",
        notes: formData.notes.trim() || undefined,
      }).unwrap();

      setIsSuccess(true);
      toast.success("Area request submitted successfully!");
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to submit request. Please try again.");
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setFormData({
      name: "",
      phone: "",
      email: "",
      areaName: "",
      city: "Barishal",
      district: "Barishal",
      notes: "",
    });
    onClose();
  };

  const set = (key: keyof typeof formData, value: string) => setFormData((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="mm-overlay" onMouseDown={(e) => e.target === e.currentTarget && handleResetAndClose()} onKeyDown={(e) => e.key === "Escape" && handleResetAndClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="area-req-title" className="mm-dialog" style={{ maxWidth: 560, marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, padding: "26px 28px 18px", borderBottom: "1px solid var(--mm-line)" }}>
          <div>
            <div className="mm-eyebrow">Delivery coverage</div>
            <h2 id="area-req-title" className="mm-serif" style={{ fontSize: 26, fontWeight: 600, margin: "6px 0 0" }}>
              {isSuccess ? "Request received" : "Request your area"}
            </h2>
            {!isSuccess && <p className="mm-cap" style={{ fontSize: 14, margin: "4px 0 0" }}>Tell us where you live and we will let you know when we deliver there.</p>}
          </div>
          <button type="button" className="mm-circle" onClick={handleResetAndClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        {isSuccess ? (
          <div style={{ padding: "32px 28px 28px", textAlign: "center" }}>
            <span style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--mm-sage)", color: "var(--mm-green)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
            </span>
            <p style={{ margin: "16px auto 0", maxWidth: 400, fontSize: 16, lineHeight: 1.6, color: "var(--mm-text-2)" }}>
              Thank you, <strong style={{ color: "var(--mm-ink)" }}>{formData.name}</strong>. We have noted your interest in{" "}
              <strong style={{ color: "var(--mm-green)" }}>{formData.areaName}</strong> and will tell you as soon as delivery starts there.
            </p>
            <button type="button" className="mm-btn mm-btn-d" onClick={handleResetAndClose} style={{ width: "100%", marginTop: 24 }}>Done</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ padding: "22px 28px 28px", display: "grid", gap: 16 }}>
            <div>
              <label htmlFor="ar-area" className="mm-label">Area / neighbourhood <span style={{ color: "var(--mm-rust)" }}>*</span></label>
              <input id="ar-area" className="mm-field" required value={formData.areaName} onChange={(e) => set("areaName", e.target.value)} placeholder="e.g. Rupatoli, Kashipur, Amanatganj" />
            </div>
            <div className="mm-ck-2">
              <div>
                <label htmlFor="ar-name" className="mm-label">Your name <span style={{ color: "var(--mm-rust)" }}>*</span></label>
                <input id="ar-name" className="mm-field" required autoComplete="name" value={formData.name} onChange={(e) => set("name", e.target.value)} placeholder="Full name" />
              </div>
              <div>
                <label htmlFor="ar-phone" className="mm-label">Mobile number <span style={{ color: "var(--mm-rust)" }}>*</span></label>
                <input id="ar-phone" className="mm-field" type="tel" inputMode="tel" required autoComplete="tel" value={formData.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01XXXXXXXXX" />
              </div>
            </div>
            <div className="mm-ck-2">
              <div>
                <label htmlFor="ar-email" className="mm-label">Email <span className="mm-cap" style={{ fontWeight: 400 }}>(optional)</span></label>
                <input id="ar-email" className="mm-field" type="email" autoComplete="email" value={formData.email} onChange={(e) => set("email", e.target.value)} placeholder="name@example.com" />
              </div>
              <div>
                <label htmlFor="ar-city" className="mm-label">City / district</label>
                <input id="ar-city" className="mm-field" value={formData.city} onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value, district: e.target.value }))} placeholder="Barishal" />
              </div>
            </div>
            <div>
              <label htmlFor="ar-notes" className="mm-label">Nearby landmark <span className="mm-cap" style={{ fontWeight: 400 }}>(optional)</span></label>
              <textarea id="ar-notes" className="mm-field" rows={2} style={{ resize: "none" }} value={formData.notes} onChange={(e) => set("notes", e.target.value)} placeholder="e.g. Near BM College main gate" />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
              <button type="button" className="mm-ob" onClick={handleResetAndClose}>Cancel</button>
              <button type="submit" className="mm-ob pri" disabled={isLoading}>{isLoading ? "Sending…" : "Send request"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
