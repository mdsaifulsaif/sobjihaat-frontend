"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import RequestAreaModal from "./RequestAreaModal";
import type { HomeSectionData } from "./types";

// leaflet শুধু browser এ চলে
const CoverageMap = dynamic(() => import("./CoverageMap"), { ssr: false });

export default function CoverageSection({ section, areas }: { section: HomeSectionData; areas: any[] }) {
  const [open, setOpen] = useState(false);
  const active = areas.filter((area) => area.isActive !== false);
  return (
    <section className="mm-wrap mm-sec" id="areas">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 64, alignItems: "center" }}>
        <div style={{ flex: "1 1 360px", minWidth: 0 }}>
          {section.eyebrow && <div className="mm-eyebrow">{section.eyebrow}</div>}
          {section.title && <h2 className="mm-h2" style={{ marginTop: 8 }}>{section.title}</h2>}
          {active.length > 0 && (
            <ul style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "0 24px", marginTop: 28, listStyle: "none", padding: 0 }}>
              {active.map((area) => (
                <li key={area._id} style={{ padding: "14px 0", borderBottom: "1px solid var(--mm-line)" }}>{area.name}</li>
              ))}
            </ul>
          )}
          {section.subtitle && <p style={{ margin: "24px 0 16px", color: "var(--mm-text-2)", lineHeight: 1.6 }}>{section.subtitle}</p>}
          <button type="button" className="mm-btn mm-btn-l" onClick={() => setOpen(true)} style={{ marginTop: section.subtitle ? 0 : 24 }}>
            Request your area
          </button>
        </div>
        {active.length > 0 && (
          <div style={{ flex: "1.2 1 440px", minWidth: 0 }}>
            <CoverageMap areas={active} />
          </div>
        )}
      </div>
      <RequestAreaModal isOpen={open} onClose={() => setOpen(false)} />
    </section>
  );
}
