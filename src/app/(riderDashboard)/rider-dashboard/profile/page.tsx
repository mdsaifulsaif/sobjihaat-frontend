'use client';

import Image from 'next/image';
import { toast } from 'react-hot-toast';
import { FiCheckCircle, FiClock, FiCreditCard, FiMapPin, FiPackage, FiPhone, FiStar, FiTruck } from 'react-icons/fi';
import { useGetMyRiderProfileQuery, useUpdateRiderStatusMutation } from '@/redux/api/riderApi';

const STATUSES = [
  { value: 'online', label: 'Online', dot: '#8BC79E' },
  { value: 'busy', label: 'Busy', dot: '#E0B256' },
  { value: 'offline', label: 'Offline', dot: '#B9B4A5' },
];

const money = (n: number) => `৳${Number(n || 0).toLocaleString('en-US')}`;
// শুধু এই গাড়িগুলোর number plate থাকে (backend এর PLATED_VEHICLES)
const PLATED = ['motorcycle', 'van'];

const Row = ({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: React.ReactNode }) => (
  <div className="mm-rp-row">
    <span className="mm-rp-ico"><Icon size={17} /></span>
    <span className="mm-cap" style={{ fontSize: 14 }}>{label}</span>
    <span className="mm-rp-val">{value}</span>
  </div>
);

// Rider এর profile — উপরে পরিচয় ও status, তারপর হিসাব, তারপর তথ্যের card
export default function RiderProfilePage() {
  const { data, isLoading, isError, refetch } = useGetMyRiderProfileQuery({});
  const [updateStatus, { isLoading: isUpdating }] = useUpdateRiderStatusMutation();

  if (isLoading) {
    return (
      <div className="mm-rp">
        <div className="mm-card animate-pulse" style={{ height: 180 }} />
        <div className="mm-rd-stats">{[0, 1, 2, 3].map((i) => <div key={i} className="mm-card animate-pulse" style={{ height: 104 }} />)}</div>
        <div className="mm-card animate-pulse" style={{ height: 260 }} />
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
  const vehicle = String(rider.vehicleType || '');
  const hasPlate = PLATED.includes(vehicle) && Boolean(rider.vehicleNumber);
  const joined = rider.createdAt ? new Date(rider.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '';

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
    { label: 'Deliveries', value: String(rider.totalDeliveries || 0), icon: FiPackage },
    { label: 'Rating', value: Number(rider.rating || 5).toFixed(1), icon: FiStar },
    { label: 'Total earned', value: money(rider.totalEarnings), icon: FiCheckCircle },
    { label: 'Waiting payout', value: money(rider.pendingPayout), icon: FiClock },
  ];

  return (
    <div className="mm-rp">
      <section className="mm-card mm-rp-hero">
        <div className="mm-rp-who">
          <span className="mm-rp-avatar" aria-hidden="true">{rider.fullName?.charAt(0)?.toUpperCase() ?? 'R'}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 className="mm-serif" style={{ fontSize: 'clamp(24px, 3vw, 30px)', fontWeight: 700, margin: 0 }}>{rider.fullName}</h1>
              <span className="mm-st-badge" style={{ background: rider.isActive ? 'var(--mm-sage)' : '#F6EBD0', color: rider.isActive ? 'var(--mm-green)' : '#8A5A12' }}>
                {rider.isActive ? 'Approved rider' : 'Account paused'}
              </span>
            </div>
            <div className="mm-cap" style={{ fontSize: 14, marginTop: 4 }}>
              Rider ID {rider._id?.slice(-8)?.toUpperCase()}{joined && ` · Joined ${joined}`}
            </div>
          </div>
        </div>
        <div className="mm-rp-status">
          <div className="mm-label" style={{ marginBottom: 8 }}>Your status</div>
          <div role="radiogroup" aria-label="Status" className="mm-rd-seg">
            {STATUSES.map((s) => (
              <button key={s.value} type="button" role="radio" aria-checked={rider.status === s.value} disabled={isUpdating} onClick={() => changeStatus(s.value)}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.dot }} />
                {s.label}
              </button>
            ))}
          </div>
          <p className="mm-cap" style={{ margin: '8px 0 0' }}>You only get new orders while you are online.</p>
        </div>
      </section>

      <div className="mm-rd-stats">
        {stats.map((s) => (
          <div key={s.label} className="mm-card mm-rp-stat">
            <span className="mm-rp-ico lg"><s.icon size={20} /></span>
            <div>
              <div className="mm-cap" style={{ fontSize: 14 }}>{s.label}</div>
              <div className="mm-serif" style={{ fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mm-rp-grid">
        <section className="mm-card mm-rp-box">
          <h2 className="mm-rp-h">Delivery details</h2>
          <Row icon={FiPhone} label="Phone" value={rider.phone || '—'} />
          <Row icon={FiTruck} label="Vehicle" value={<span style={{ textTransform: 'capitalize' }}>{vehicle.replace('_', ' ') || '—'}</span>} />
          {hasPlate && <Row icon={FiCreditCard} label="Vehicle number" value={rider.vehicleNumber} />}
        </section>

        <section className="mm-card mm-rp-box">
          <h2 className="mm-rp-h">Working areas</h2>
          {areas.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {areas.map((a) => (
                <span key={a._id} className="mm-chip" style={{ gap: 6, background: 'var(--mm-sage)', borderColor: 'var(--mm-sage-3)', color: 'var(--mm-green)' }}>
                  <FiMapPin size={14} aria-hidden="true" />{a.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="mm-cap" style={{ fontSize: 15, margin: 0 }}>No areas yet. The admin will assign your areas.</p>
          )}
          <p className="mm-cap" style={{ margin: '16px 0 0' }}>You get orders from these areas. Ask the admin to change them.</p>
        </section>

        <section className="mm-card mm-rp-box">
          <h2 className="mm-rp-h">Identity</h2>
          {rider.nidImage && (
            <div className="mm-rp-nid">
              <Image src={rider.nidImage} alt="Your NID card" fill sizes="(max-width: 1000px) 100vw, 360px" className="object-cover" />
            </div>
          )}
          <div className="mm-cap" style={{ fontSize: 14, marginTop: rider.nidImage ? 14 : 0 }}>NID number</div>
          <div style={{ fontWeight: 600, fontSize: 18, letterSpacing: '.04em' }}>{maskedNid}</div>
        </section>
      </div>
    </div>
  );
}
