// src/components/modals/ComplainModal.tsx
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useCreateComplaintMutation } from "@/redux/api/complainApi";
import { X, Upload, Loader2 } from "lucide-react";
import { showNotification } from "@/redux";
import { closeComplainModal } from "@/redux/slices/uiSlice";
import toast from "react-hot-toast";
import MmSelect from "@/components/shared/MmSelect";

const SUBJECTS = [
  "Product Quality Issue",
  "Delivery Problem",
  "Wrong Item Received",
  "Payment Issue",
  "Customer Service",
  "Other",
];

// Bangladeshi mobile number validation (01XXXXXXXXX)
const isValidBDPhone = (phone: string) => {
  const cleaned = phone.replace(/\s+/g, "");
  return /^01[3-9]\d{8}$/.test(cleaned);
};

export default function ComplainModal() {
  const dispatch = useDispatch();

  const isOpen = useSelector(
    (state: RootState) => state.ui.isComplainModalOpen
  );

  const [createComplaint, { isLoading }] =
    useCreateComplaintMutation();

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // =========================
  // Image Change
  // =========================
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    // Max 5MB
    if (file.size > 5 * 1024 * 1024) {
      dispatch(
        showNotification({
          type: "error",
          message: "Image size must be less than 5MB",
        })
      );
      return;
    }

    // Allowed image types
    if (
      !["image/jpeg", "image/png", "image/jpg"].includes(
        file.type
      )
    ) {
      dispatch(
        showNotification({
          type: "error",
          message: "Only JPG/PNG allowed",
        })
      );
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  // =========================
  // Remove Image
  // =========================
  const removeImage = () => {
    setImage(null);
    setPreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =========================
  // Submit Complaint
  // =========================
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!subject || !description.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    // Phone number required + validation
    if (!phoneNumber.trim()) {
      toast.error("Phone number is required.");
      return;
    }

    if (!isValidBDPhone(phoneNumber)) {
      toast.error(
        "Please enter a valid Bangladeshi phone number (e.g. 017XXXXXXXX)"
      );
      return;
    }

    const formData = new FormData();

    formData.append("phoneNumber", phoneNumber.trim());

    formData.append(
      "text",
      `[${subject}] ${description.trim()}`
    );

    if (image) {
      formData.append("images", image);
    }

    try {
      await createComplaint(formData).unwrap();

      // ✅ Success Toast
      toast.success("Complaint submitted successfully!");

      // Reset
      setSubject("");
      setDescription("");
      setPhoneNumber("");
      setImage(null);
      setPreview(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      dispatch(closeComplainModal());
    } catch (err: any) {
      // ❌ Error Toast
      toast.error(
        err?.data?.message ||
          "Something went wrong. Please try again."
      );
    }
  };

  const close = () => dispatch(closeComplainModal());

  return (
    <div className="mm-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()} onKeyDown={(e) => e.key === "Escape" && close()}>
      <div role="dialog" aria-modal="true" aria-labelledby="complain-title" className="mm-dialog" style={{ maxWidth: 560, marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, padding: "26px 28px 18px", borderBottom: "1px solid var(--mm-line)" }}>
          <div>
            <div className="mm-eyebrow">Help & feedback</div>
            <h2 id="complain-title" className="mm-serif" style={{ fontSize: 26, fontWeight: 600, margin: "6px 0 0" }}>Tell us what went wrong</h2>
            <p className="mm-cap" style={{ fontSize: 14, margin: "4px 0 0" }}>We read every message and will call you back.</p>
          </div>
          <button type="button" className="mm-circle" onClick={close} aria-label="Close">
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: "22px 28px 28px", display: "grid", gap: 16 }}>
          <div>
            <span className="mm-label">Subject <span style={{ color: "var(--mm-rust)" }}>*</span></span>
            <MmSelect
              ariaLabel="Subject"
              required
              value={subject}
              onChange={setSubject}
              placeholder="Select a subject"
              options={SUBJECTS.map((s) => ({ value: s, label: s }))}
            />
          </div>

          <div>
            <label htmlFor="complain-text" className="mm-label">What happened? <span style={{ color: "var(--mm-rust)" }}>*</span></label>
            <textarea
              id="complain-text"
              className="mm-field"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              style={{ resize: "none" }}
              placeholder="Please describe the issue…"
            />
          </div>

          <div>
            <label htmlFor="complain-phone" className="mm-label">Phone number <span style={{ color: "var(--mm-rust)" }}>*</span></label>
            <input
              id="complain-phone"
              className="mm-field"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phoneNumber}
              onChange={(e) => {
                // শুধু সংখ্যা, সর্বোচ্চ ১১টা
                const value = e.target.value.replace(/\D/g, "");
                if (value.length <= 11) setPhoneNumber(value);
              }}
              required
              placeholder="01XXXXXXXXX"
              maxLength={11}
            />
            <p className="mm-cap" style={{ margin: "6px 0 0" }}>11 digits, e.g. 017XXXXXXXX</p>
          </div>

          <div>
            <span className="mm-label">Photo <span className="mm-cap" style={{ fontWeight: 400 }}>(optional)</span></span>
            {!preview ? (
              <button type="button" className="mm-upload" onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-5 h-5" aria-hidden="true" />
                <span style={{ textAlign: "left" }}>
                  <span style={{ display: "block", fontWeight: 600, fontSize: 15 }}>Add a photo</span>
                  <span className="mm-cap">JPG or PNG, up to 5 MB</span>
                </span>
              </button>
            ) : (
              <div style={{ position: "relative", display: "inline-block" }}>
                <div style={{ position: "relative", width: 96, height: 96, borderRadius: "var(--mm-r)", overflow: "hidden", border: "1px solid var(--mm-line)" }}>
                  <Image src={preview} alt="Selected photo" fill sizes="96px" className="object-cover" unoptimized />
                </div>
                <button
                  type="button"
                  onClick={removeImage}
                  aria-label="Remove photo"
                  style={{ position: "absolute", top: -8, right: -8, width: 28, height: 28, borderRadius: "50%", border: 0, background: "var(--mm-rust)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/jpg" onChange={handleImageChange} className="hidden" />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            <button type="button" className="mm-ob" onClick={close}>Cancel</button>
            <button type="submit" className="mm-ob pri" disabled={isLoading}>
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {isLoading ? "Sending…" : "Send"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
