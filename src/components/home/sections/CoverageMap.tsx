'use client';

import { useEffect, useRef, useMemo } from 'react';

// ডেলিভারি এলাকার map (আগের Deliverycoverage থেকে আলাদা করা)
const KNOWN_COORDINATES: Record<string, [number, number]> = {
  'bangla bazar': [22.6950, 90.3690],
  'banglabazar': [22.6950, 90.3690],
  'rupatoli': [22.6975, 90.3755],
  'barisal sadar': [22.7055, 90.3555],
  'sadar': [22.7055, 90.3555],
  'kashipur': [22.7185, 90.3680],
  'natullabad': [22.6885, 90.3625],
  'amtala': [22.6755, 90.3745],
  'choumatha': [22.7020, 90.3580],
  'c&b road': [22.7100, 90.3600],
  'sagordi': [22.6850, 90.3700],
  'chandmari': [22.6910, 90.3780],
  'notun bazar': [22.7080, 90.3700],
  'launch ghat': [22.7060, 90.3750],
  'band road': [22.7020, 90.3720],
  'goriar par': [22.7300, 90.3400],
};

/* ─── Generate organic polygon zone around a center coordinate ─── */
function generateOrganicPolygon(center: [number, number], radiusKm = 0.65, seed = 1): [number, number][] {
  const points: [number, number][] = [];
  const numPoints = 8;
  const latRadius = radiusKm / 110.574;
  const lngRadius = radiusKm / (111.320 * Math.cos((center[0] * Math.PI) / 180));

  for (let i = 0; i < numPoints; i++) {
    const angle = (i * 2 * Math.PI) / numPoints;
    // Add subtle variation (8-15%) so it appears as a smooth, organic delivery zone
    const factor = 0.88 + 0.22 * Math.sin(angle * 2 + seed);
    const lat = center[0] + latRadius * factor * Math.sin(angle);
    const lng = center[1] + lngRadius * factor * Math.cos(angle);
    points.push([Number(lat.toFixed(6)), Number(lng.toFixed(6))]);
  }
  return points;
}

/* ─── Hash function to place unknown area names deterministically around Barisal ─── */
function hashNameToOffset(name: string, index: number): [number, number] {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i);
    hash |= 0;
  }
  const angle = ((Math.abs(hash) % 360) + index * 45) * (Math.PI / 180);
  const distance = 0.012 + ((Math.abs(hash) % 20) * 0.001); // 1-2 km from center
  const baseLat = 22.7010;
  const baseLng = 90.3535;
  return [baseLat + distance * Math.sin(angle), baseLng + distance * Math.cos(angle)];
}

export interface AreaItem {
  _id?: string;
  id?: string | number;
  name: string;
  isActive?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  radius?: number;
}

interface Zone {
  id: string | number;
  name: string;
  status: 'active' | 'coming_soon';
  center: [number, number];
  polygon: [number, number][];
}

// leaflet এর SVG এ css var চলে না — তাই theme এর আসল রং পড়ে নেওয়া হয়
const themeGreen = () =>
  getComputedStyle(document.documentElement).getPropertyValue('--mm-green').trim() || '#1F4D3A';
const COMING = '#94a3b8';

/* ─── Leaflet Map Subcomponent ─── */
function LeafletMap({ zones }: { zones: Zone[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let isCancelled = false;

    (async () => {
      try {
        const L = (await import('leaflet')).default;
        if (isCancelled || !containerRef.current) return;

        // Clean up previous instance if needed
        if (mapRef.current) {
          mapRef.current.remove();
          mapRef.current = null;
        }

        if ((containerRef.current as any)._leaflet_id) {
          delete (containerRef.current as any)._leaflet_id;
        }

        // Initialize map
        const defaultCenter: [number, number] = zones[0]?.center || [22.7010, 90.3650];
        const map = L.map(containerRef.current, {
          center: defaultCenter,
          zoom: 13,
          zoomControl: true,
          scrollWheelZoom: false,
          attributionControl: false,
        });

        if (isCancelled) {
          map.remove();
          return;
        }

        mapRef.current = map;

        // 100% Free OpenStreetMap Tiles (No API key, No watermark)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          subdomains: ['a', 'b', 'c'],
        }).addTo(map);

        const allLatLngs: [number, number][] = [];

        const primary = themeGreen();
        zones.forEach((zone) => {
          const isActive = zone.status === 'active';
          const color = isActive ? primary : COMING;

          // Delivery coverage zone polygon
          L.polygon(zone.polygon as [number, number][], {
            color,
            weight: isActive ? 2 : 1.5,
            dashArray: isActive ? undefined : '5, 5',
            fillColor: color,
            fillOpacity: isActive ? 0.22 : 0.10,
          }).addTo(map);

          zone.polygon.forEach(([lat, lng]) => allLatLngs.push([lat, lng]));

          // Custom Marker with Pin & Name Label Badge
          const pinSvg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="38" viewBox="0 0 30 40">
              <defs>
                <filter id="sh_${zone.id}" x="-30%" y="-10%" width="160%" height="150%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.25"/>
                </filter>
              </defs>
              <g filter="url(#sh_${zone.id})">
                <path d="M15 1C8 1 2 7 2 14c0 10.5 13 25 13 25S28 24.5 28 14C28 7 22 1 15 1Z" fill="${color}"/>
                <circle cx="15" cy="13.5" r="5.5" fill="white"/>
                <circle cx="15" cy="13.5" r="2.8" fill="${color}"/>
              </g>
            </svg>`;

          const labelHtml = `
            <div style="display:flex;flex-direction:column;align-items:center;gap:3px;pointer-events:auto;cursor:pointer">
              ${pinSvg}
              <div style="
                background:white;
                border:1px solid ${isActive ? '#d1fae5' : '#e2e8f0'};
                border-radius:20px;
                padding:3px 12px;
                font-size:11px;
                font-weight:700;
                color:#1f2937;
                white-space:nowrap;
                box-shadow:0 3px 10px rgba(0,0,0,0.12);
                line-height:1.4;
              ">
                ${zone.name}
              </div>
            </div>`;

          const marker = L.marker(zone.center, {
            icon: L.divIcon({
              html: labelHtml,
              className: '',
              iconSize: [120, 80],
              iconAnchor: [60, 78],
            }),
          }).addTo(map);

          // Popup on click
          marker.bindPopup(`
            <div style="padding:6px 4px;font-family:sans-serif">
              <h4 style="margin:0 0 4px;font-size:13px;font-weight:bold;color:#111827">${zone.name}</h4>
              <p style="margin:0;font-size:11px;color:${isActive ? '#059669' : '#64748b'};font-weight:600">
                ${isActive ? '✓ ডেলিভারি এভেইলেবল (30-45 মিনিট)' : '🕒 শীঘ্রই আসছে (Coming Soon)'}
              </p>
            </div>
          `);
        });

        // Auto-fit map to show all zones nicely
        if (allLatLngs.length && !isCancelled) {
          map.fitBounds(allLatLngs as [number, number][], { padding: [45, 45] });
        }
      } catch (err) {
        console.warn('Leaflet map initialization warning:', err);
      }
    })();

    return () => {
      isCancelled = true;
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch (e) {
          // ignore
        }
        mapRef.current = null;
      }
      if (containerRef.current && (containerRef.current as any)._leaflet_id) {
        delete (containerRef.current as any)._leaflet_id;
      }
    };
  }, [zones]);

  return <div ref={containerRef} style={{ height: '100%', width: '100%' }} />;
}

export default function CoverageMap({ areas }: { areas: AreaItem[] }) {
  const zones: Zone[] = useMemo(() => {
    if (!areas || areas.length === 0) {
      return [];
    }

    return areas.map((area, index) => {
      const nameLower = area.name.trim().toLowerCase();

      // 1. Check if area has direct coordinates from DB
      let center: [number, number];
      if (area.latitude && area.longitude) {
        center = [Number(area.latitude), Number(area.longitude)];
      } else if (KNOWN_COORDINATES[nameLower]) {
        // 2. Check if matched in known Barisal coordinates
        center = KNOWN_COORDINATES[nameLower];
      } else {
        // 3. Fallback deterministic offset for any new area
        center = hashNameToOffset(area.name, index);
      }

      const radiusKm = area.radius ? area.radius / 1000 : 0.7;
      const polygon = generateOrganicPolygon(center, radiusKm, index);
      const status: 'active' | 'coming_soon' = area.isActive !== false ? 'active' : 'coming_soon';

      return {
        id: area._id || area.id || index + 1,
        name: area.name,
        status,
        center,
        polygon,
      };
    });
  }, [areas]);

  return (
    <div style={{ position: 'relative', width: '100%', aspectRatio: '4 / 3', borderRadius: 'var(--mm-r)', overflow: 'hidden', background: 'var(--mm-sage-2)', isolation: 'isolate' }}>
      <style>{`
        @import url('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css');
        .leaflet-tile {
          filter: saturate(0.85) contrast(0.96) brightness(1.02);
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 4px 16px rgba(0,0,0,0.12) !important;
          padding: 0 !important;
        }
        .leaflet-popup-content {
          margin: 10px 14px !important;
        }
        .leaflet-control-zoom {
          border: none !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.10) !important;
          border-radius: 10px !important;
          overflow: hidden;
        }
        .leaflet-control-zoom a {
          color: #374151 !important;
          font-size: 15px !important;
          width: 32px !important;
          height: 32px !important;
          line-height: 32px !important;
        }
        .leaflet-control-zoom a:hover {
          background: #f0faf0 !important;
        }
      `}</style>
      <LeafletMap zones={zones} />
    </div>
  );
}
