"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { FiCheck, FiClock, FiDollarSign, FiMapPin, FiSearch, FiShield, FiTrendingUp, FiUpload, FiX } from "react-icons/fi";
import { useApplyForRiderMutation } from "@/redux/api/riderApi";
import { useGetAllAreasQuery } from "@/redux/api/areaApi";
import MmSelect from "@/components/shared/MmSelect";
import { useStoreSettings } from "@/components/providers/StoreSettingsProvider";

type Area = { _id: string; name: string };

const MAX_NID_SIZE = 5 * 1024 * 1024;

const VEHICLES = [
  { value: "motorcycle", label: "Motorcycle" },
  { value: "bicycle", label: "Bicycle" },
  { value: "van", label: "Van" },
  { value: "on_foot", label: "On foot" },
];
// bicycle / on foot এর number plate থাকে না
const PLATED = ["motorcycle", "van"];

const BENEFITS = [
  { icon: FiDollarSign, title: "Earn more", text: "Competitive pay per delivery, plus bonuses and incentives." },
  { icon: FiClock, title: "Flexible time", text: "Work on your own schedule — deliver when you're free." },
  { icon: FiShield, title: "Safety first", text: "Clear routes in your own area and support when you need it." },
  { icon: FiTrendingUp, title: "Regular payouts", text: "Request your earnings straight from your rider dashboard." },
];

const errorMessage = (error: unknown) =>
  (error as { data?: { message?: string } })?.data?.message || "Failed to submit application";

export default function RiderApplyPage() {
  const store = useStoreSettings();
  const [applyForRider, { isLoading }] = useApplyForRiderMutation();
  const { data: areasResponse, isLoading: areasLoading } = useGetAllAreasQuery({});

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    nidNumber: "",
    vehicleType: "motorcycle",
    vehicleNumber: "",
  });
  const [nidImage, setNidImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selected, setSelected] = useState<Area[]>([]);
  const [areaSearch, setAreaSearch] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // পুরনো preview URL ছেড়ে দাও
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const areas: Area[] = useMemo(() => areasResponse?.data ?? [], [areasResponse]);
  const filteredAreas = useMemo(() => {
    const q = areaSearch.trim().toLowerCase();
    return q ? areas.filter((a) => a.name.toLowerCase().includes(q)) : areas;
  }, [areas, areaSearch]);

  const needsPlate = PLATED.includes(form.vehicleType);

  const set = (name: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [name]: e.target.value }));

  const toggleArea = (area: Area) =>
    setSelected((prev) => (prev.some((a) => a._id === area._id) ? prev.filter((a) => a._id !== area._id) : [...prev, area]));

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Please choose an image file");
    if (file.size > MAX_NID_SIZE) return void toast.error("Image must be 5MB or smaller");
    setNidImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (needsPlate && !form.vehicleNumber.trim()) return void toast.error("Please enter your vehicle number");
    if (!nidImage) return void toast.error("NID image is required");
    if (selected.length === 0) return void toast.error("Please select at least one area");

    try {
      await applyForRider({
        body: {
          ...form,
          vehicleNumber: needsPlate ? form.vehicleNumber.trim() : undefined,
          preferredAreas: selected.map((a) => a._id),
        },
        files: { nidImage: [nidImage] },
      }).unwrap();
      toast.success("Application submitted successfully!");
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (submitted) {
    return (
      <main className="mm-wrap" style={{ paddingTop: 48, paddingBottom: 96, maxWidth: 640 }}>
        <div className="mm-card mm-rider-done">
          <span className="mm-rider-done-icon" aria-hidden="true"><FiCheck size={34} /></span>
          <div className="mm-eyebrow" style={{ marginTop: 20 }}>Application received</div>
          <h1 className="mm-serif mm-shop-title" style={{ textTransform: "none" }}>Thank you, {form.fullName.split(" ")[0] || "rider"}!</h1>
          <p style={{ margin: "8px auto 0", color: "var(--mm-text-2)", fontSize: 16, lineHeight: 1.55, maxWidth: 440 }}>
            Your rider application is now under review.
          </p>
          <div className="mm-rider-next">
            <FiClock size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ margin: 0 }}>
              We&apos;ll verify your details and NID within <strong>24 hours</strong>, then contact you by phone or email.
            </p>
          </div>
          <Link href="/" className="mm-btn mm-btn-d" style={{ width: "100%", minHeight: 52, marginTop: 24 }}>Back to home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mm-wrap" style={{ paddingTop: 32, paddingBottom: 96, maxWidth: 1200 }}>
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 14 }}>
        <Link href="/" style={{ color: "var(--mm-muted)" }}>Home</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>Become a rider</span>
      </nav>

      <header style={{ marginTop: 20 }}>
        <div className="mm-eyebrow">Join our delivery team</div>
        <h1 className="mm-serif mm-shop-title" style={{ textTransform: "none" }}>Apply to be a rider</h1>
        <p style={{ margin: "6px 0 0", color: "var(--mm-text-2)", fontSize: 16, lineHeight: 1.55, maxWidth: 560 }}>
          Deliver fresh groceries in your own neighbourhood with {store.siteName} and earn on your own schedule.
        </p>
      </header>

      <div className="mm-rider-grid">
        <form onSubmit={handleSubmit} className="mm-rider-form">
          <section className="mm-card mm-rider-sec">
            <h2 className="mm-rider-h"><span className="mm-rider-n">1</span>Personal information</h2>
            <div className="mm-rider-fields">
              <div>
                <label htmlFor="ra-name" className="mm-label">Full name</label>
                <input id="ra-name" className="mm-field" required autoComplete="name" placeholder="Your full name" value={form.fullName} onChange={set("fullName")} />
              </div>
              <div>
                <label htmlFor="ra-phone" className="mm-label">Phone number</label>
                <input id="ra-phone" className="mm-field" type="tel" inputMode="tel" required autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set("phone")} />
              </div>
              <div className="mm-rider-full">
                <label htmlFor="ra-nid" className="mm-label">NID number</label>
                <input id="ra-nid" className="mm-field" inputMode="numeric" required autoComplete="off" placeholder="Your national ID number" value={form.nidNumber} onChange={set("nidNumber")} />
              </div>
            </div>
          </section>

          <section className="mm-card mm-rider-sec">
            <h2 className="mm-rider-h"><span className="mm-rider-n">2</span>Vehicle</h2>
            <div className="mm-rider-fields">
              <div>
                <span className="mm-label">Vehicle type</span>
                <MmSelect
                  name="vehicleType"
                  ariaLabel="Vehicle type"
                  value={form.vehicleType}
                  onChange={(v) => setForm((p) => ({ ...p, vehicleType: v }))}
                  options={VEHICLES}
                />
              </div>
              {needsPlate ? (
                <div>
                  <label htmlFor="ra-vehicle" className="mm-label">Vehicle number</label>
                  <input id="ra-vehicle" className="mm-field" required autoComplete="off" placeholder="Dhaka-METRO-GA-12-3456" value={form.vehicleNumber} onChange={set("vehicleNumber")} />
                </div>
              ) : (
                <p className="mm-cap" style={{ alignSelf: "end", margin: 0, fontSize: 14, minHeight: 48, display: "flex", alignItems: "center" }}>
                  No vehicle number needed for a {form.vehicleType === "bicycle" ? "bicycle" : "rider on foot"}.
                </p>
              )}
            </div>
          </section>

          <section className="mm-card mm-rider-sec">
            <h2 className="mm-rider-h"><span className="mm-rider-n">3</span>NID photo</h2>
            <p className="mm-cap" style={{ margin: "-6px 0 14px", fontSize: 14 }}>A clear photo of the front side. PNG or JPG, up to 5MB.</p>
            <input id="ra-nid-image" type="file" accept="image/*" onChange={handleFile} className="sr-only" />
            <label htmlFor="ra-nid-image" className={`mm-rider-drop${preview ? " has" : ""}`}>
              {preview ? (
                <>
                  <span className="mm-rider-thumb">
                    <Image src={preview} alt="NID preview" fill sizes="160px" style={{ objectFit: "cover" }} unoptimized />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{nidImage?.name}</span>
                    <span className="mm-cap">Click to change photo</span>
                  </span>
                </>
              ) : (
                <>
                  <span className="mm-circle" style={{ background: "var(--mm-sage)", color: "var(--mm-green)" }} aria-hidden="true"><FiUpload size={18} /></span>
                  <span>
                    <span style={{ display: "block", fontWeight: 600 }}>Upload NID photo</span>
                    <span className="mm-cap">Tap to choose an image</span>
                  </span>
                </>
              )}
            </label>
          </section>

          <section className="mm-card mm-rider-sec">
            <h2 className="mm-rider-h"><span className="mm-rider-n">4</span>Preferred delivery areas</h2>
            <p className="mm-cap" style={{ margin: "-6px 0 14px", fontSize: 14 }}>Pick every area you can deliver to.</p>
            <div style={{ position: "relative" }}>
              <FiSearch aria-hidden="true" size={18} style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--mm-muted)" }} />
              <input
                className="mm-field"
                style={{ paddingLeft: 44 }}
                type="search"
                aria-label="Search areas"
                placeholder="Search areas…"
                value={areaSearch}
                onChange={(e) => setAreaSearch(e.target.value)}
              />
            </div>

            <div className="mm-rider-areas" role="group" aria-label="Delivery areas">
              {areasLoading ? (
                <p className="mm-cap" style={{ margin: 0 }}>Loading areas…</p>
              ) : filteredAreas.length === 0 ? (
                <p className="mm-cap" style={{ margin: 0 }}>{areaSearch ? "No areas match your search" : "No areas available"}</p>
              ) : (
                filteredAreas.map((area) => {
                  const on = selected.some((a) => a._id === area._id);
                  return (
                    <button key={area._id} type="button" className="mm-chip mm-track-chip" aria-pressed={on} onClick={() => toggleArea(area)}>
                      {on ? <FiCheck size={14} aria-hidden="true" /> : <FiMapPin size={14} aria-hidden="true" />}
                      {area.name}
                    </button>
                  );
                })
              )}
            </div>

            {selected.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div className="mm-cap" style={{ marginBottom: 8 }}>Selected ({selected.length})</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {selected.map((area) => (
                    <span key={area._id} className="mm-rider-tag">
                      {area.name}
                      <button type="button" aria-label={`Remove ${area.name}`} onClick={() => toggleArea(area)}><FiX size={14} /></button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          <button type="submit" className="mm-btn mm-btn-d" disabled={isLoading} style={{ width: "100%", minHeight: 56, fontSize: 16 }}>
            {isLoading ? "Submitting…" : "Submit application"}
          </button>
          <p className="mm-cap" style={{ textAlign: "center", margin: 0 }}>
            By applying you agree to our <Link href="/terms" className="mm-link">terms</Link>.
          </p>
        </form>

        <aside className="mm-rider-side">
          <div className="mm-rider-hero">
            <Image src="/img/rider.png" alt={`${store.siteName} rider`} fill sizes="(max-width: 960px) 100vw, 420px" style={{ objectFit: "contain", objectPosition: "bottom" }} priority />
          </div>
          <h2 className="mm-serif" style={{ fontSize: 24, margin: "24px 0 16px", textTransform: "none" }}>Why ride with us?</h2>
          <ul className="mm-rider-perks">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="mm-circle" aria-hidden="true"><Icon size={18} /></span>
                <span>
                  <strong>{title}</strong>
                  <span className="mm-cap" style={{ display: "block", fontSize: 14, marginTop: 2 }}>{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mm-rider-help">
            <strong>Need help?</strong>
            {store.phone && (
              <span>Call <a href={`tel:${store.phone.replace(/[^\d+]/g, "")}`} className="mm-link">{store.phone}</a></span>
            )}
            <span>Email <a href={`mailto:${store.email}`} className="mm-link">{store.email}</a></span>
          </div>
        </aside>
      </div>
    </main>
  );
}
