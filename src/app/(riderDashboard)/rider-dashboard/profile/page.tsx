'use client';

import Image from 'next/image';
import { toast } from 'react-hot-toast';
import { useGetMyRiderProfileQuery, useUpdateRiderStatusMutation } from '@/redux/api/riderApi';

const STATUSES = [
  { value: 'online', label: 'Online', dot: '#8BC79E' },
  { value: 'busy', label: 'Busy', dot: '#E0B256' },
  { value: 'offline', label: 'Offline', dot: '#B9B4A5' },
];

const money = (n: number) => `৳${Number(n || 0).toLocaleString('en-US')}`;

// একটা লাইনে label আর value
const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--mm-line-soft)', fontSize: 16 }}>
    <span style={{ color: 'var(--mm-muted)' }}>{label}</span>
    <span style={{ fontWeight: 600, textAlign: 'right' }}>{value}</span>
  </div>
);

const Head = ({ n, title }: { n: string; title: string }) => (
  <div className="mm-sh" style={{ marginBottom: 8 }}>
    <span className="mm-serif" style={{ fontSize: 15, color: 'var(--mm-muted)' }}>{n}</span>
    <h2 className="mm-serif" style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{title}</h2>
  </div>
);

// Rider এর profile — customer profile এর মতো একই design
export default function RiderProfilePage() {
  const { data, isLoading, isError, refetch } = useGetMyRiderProfileQuery({});
  const [updateStatus, { isLoading: isUpdating }] = useUpdateRiderStatusMutation();

  if (isLoading) {
    return (
      <div className="mm-acct" style={{ maxWidth: 1240, margin: '0 auto' }}>
        <aside><div className="mm-card animate-pulse" style={{ height: 320 }} /></aside>
        <div className="mm-card animate-pulse" style={{ height: 480 }} />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <h1 className="mm-serif" style={{ fontSize: 26, fontWeight: 600 }}>Could not load your profile</h1>
        <p className="mm-cap" style={{ fontSize: 15, margin: '8px 0 20px' }}>Check your connection and try again.</p>
        <button type="button" className="mm-ob pri" onClick={() => refetch()}>Try again</button>
      </div>
    );
  }

  const rider = data.data;
  const areas: { _id: string; name: string }[] = rider.assignedAreas || [];
  const nid = String(rider.nidNumber || '');
  const maskedNid = nid.length > 4 ? `•••• ${nid.slice(-4)}` : nid || '—';

  const changeStatus = async (status: string) => {
    if (status === rider.status) return;
    try {
      await updateStatus({ status }).unwrap();
      toast.success(`You are now ${status}`);
      refetch();
    } catch (err: any) {
      toast.error(err?.data?.message || 'Could not change status');
    }
  };

  const stats = [
    { label: 'Deliveries', value: String(rider.totalDeliveries || 0) },
    { label: 'Rating', value: `★ ${Number(rider.rating || 5).toFixed(1)}` },
    { label: 'Total earned', value: money(rider.totalEarnings) },
    { label: 'Waiting payout', value: money(rider.pendingPayout) },
  ];

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto' }}>
      <div className="mm-eyebrow">Rider account</div>
      <h1 className="mm-serif" style={{ fontSize: 'clamp(30px, 4vw, 40px)', lineHeight: 1.3, fontWeight: 600, margin: '8px 0 0' }}>My profile</h1>

      <div className="mm-acct" style={{ marginTop: 40, gap: 48 }}>
        <aside>
          <div className="mm-card" style={{ padding: 28 }}>
            <div style={{ position: 'relative', width: 96, height: 96 }}>
              <span style={{ width: 96, height: 96, borderRadius: '50%', background: 'var(--mm-green)', color: 'var(--mm-cream)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 700 }}>
                {rider.fullName?.charAt(0)?.toUpperCase() ?? 'R'}
              </span>
              {rider.isActive && (
                <span title="Approved rider" style={{ position: 'absolute', right: 2, bottom: 2, width: 26, height: 26, borderRadius: '50%', background: 'var(--mm-cream)', color: 'var(--mm-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff', fontSize: 14, fontWeight: 700 }}>✓</span>
              )}
            </div>
            <div className="mm-serif" style={{ fontSize: 24, fontWeight: 600, marginTop: 18 }}>{rider.fullName}</div>
            <div className="mm-cap" style={{ marginTop: 2 }}>
              Rider ID {rider._id?.slice(-8)?.toUpperCase()} · Joined {new Date(rider.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
            </div>

            <div className="mm-label" style={{ marginTop: 24 }}>Status</div>
            <div role="radiogroup" aria-label="Status" className="mm-rd-seg">
              {STATUSES.map((s) => (
                <button key={s.value} type="button" role="radio" aria-checked={rider.status === s.value} disabled={isUpdating} onClick={() => changeStatus(s.value)}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.dot }} />
                  {s.label}
                </button>
              ))}
            </div>
            <p className="mm-cap" style={{ marginTop: 10, lineHeight: 1.5 }}>You only get new orders while you are online.</p>
          </div>
        </aside>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
          <div className="mm-rd-stats">
            {stats.map((s) => (
              <div key={s.label} className="mm-card" style={{ padding: 20 }}>
                <div className="mm-cap" style={{ fontSize: 14 }}>{s.label}</div>
                <div className="mm-serif" style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>{s.value}</div>
              </div>
            ))}
          </div>

          <section>
            <Head n="01" title="Delivery details" />
            <Row label="Phone" value={rider.phone || '—'} />
            <Row label="Vehicle" value={<span style={{ textTransform: 'capitalize' }}>{rider.vehicleType?.replace('_', ' ') || '—'}</span>} />
            {rider.vehicleNumber && <Row label="Vehicle number" value={rider.vehicleNumber} />}
          </section>

          <section>
            <Head n="02" title="Working areas" />
            {areas.length ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
                {areas.map((a) => (
                  <span key={a._id} className="mm-chip" style={{ background: 'var(--mm-sage)', borderColor: 'var(--mm-sage-3)', color: 'var(--mm-green)' }}>{a.name}</span>
                ))}
              </div>
            ) : (
              <p className="mm-cap" style={{ fontSize: 15 }}>No areas yet. The admin will assign your areas.</p>
            )}
          </section>

          <section>
            <Head n="03" title="Identity" />
            <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 }}>
              {rider.nidImage && (
                <div style={{ position: 'relative', width: 160, height: 100, borderRadius: 'var(--mm-r)', overflow: 'hidden', border: '1px solid var(--mm-line-soft)', background: 'var(--mm-sand)', flex: 'none' }}>
                  <Image src={rider.nidImage} alt="Your NID card" fill sizes="160px" className="object-cover" />
                </div>
              )}
              <div style={{ flex: '1 1 200px' }}>
                <div className="mm-cap">NID number</div>
                <div style={{ fontWeight: 600, fontSize: 18, marginTop: 2 }}>{maskedNid}</div>
                <span className="mm-st-badge" style={{ marginTop: 10, background: rider.isActive ? 'var(--mm-sage)' : '#F6EBD0', color: rider.isActive ? 'var(--mm-green)' : '#8A5A12' }}>
                  {rider.isActive ? 'Approved' : 'Account paused'}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
