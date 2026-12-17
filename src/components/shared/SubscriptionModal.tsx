'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCreateSubscriptionMutation } from '@/redux/api/subscriptionApi';
import { useGetMeQuery } from '@/redux/api/authApi';
import toast from 'react-hot-toast';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    _id: string;
    name: string;
    thumbnail: string;
    regularPrice: number;
    salePrice?: number;
    subscriptionPrice?: number;
    subscriptionDiscountPercent?: number;
    subscriptionFrequency?: 'weekly' | 'monthly' | 'both';
    frequency?: 'weekly' | 'monthly' | 'both';
    variantID?: string;
    variantName?: string;
    items?: any[];
    idealFor?: string;
    category?: string;
  } | null;
}

export default function SubscriptionModal({
  isOpen,
  onClose,
  product,
}: SubscriptionModalProps) {
  const router = useRouter();
  const { data: session, status: authStatus } = useSession();
  const isAuthenticated = authStatus === 'authenticated' && !!session?.user;

  // Fetch full user profile if logged in
  const { data: meResponse } = useGetMeQuery(undefined, { skip: !isAuthenticated });
  const userProfile = meResponse?.data;

  // Fixed frequency based on package definition
  const frequency: 'weekly' | 'monthly' =
    product?.frequency === 'weekly' || product?.subscriptionFrequency === 'weekly'
      ? 'weekly'
      : 'monthly';

  const defaultDay =
    frequency === 'weekly' ? 'Every Friday (8 AM - 12 PM)' : '1st to 3rd of every month (Post-salary)';

  const [preferredDay, setPreferredDay] = useState(defaultDay);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const [createSubscription, { isLoading }] = useCreateSubscriptionMutation();

  // Reset or pre-fill user info when modal opens
  useEffect(() => {
    if (isOpen) {
      setPreferredDay(defaultDay);
      if (userProfile) {
        const name = userProfile.fullName || `${userProfile.firstName || ''} ${userProfile.lastName || ''}`.trim();
        if (name) setCustomerName(name);
        if (userProfile.phoneNumber) setCustomerPhone(userProfile.phoneNumber);
        if (userProfile.shippingAddress?.addressLine) {
          setDeliveryAddress(userProfile.shippingAddress.addressLine);
        }
      } else if (session?.user) {
        const u: any = session.user;
        const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.name || '';
        if (name) setCustomerName(name);
        if (u.phoneNumber) setCustomerPhone(u.phoneNumber);
      }
    }
  }, [isOpen, userProfile, session, defaultDay]);

  if (!isOpen || !product) return null;

  const basePrice = product.salePrice || product.subscriptionPrice || product.regularPrice;
  const totalPerDelivery = basePrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login first to subscribe');
      return;
    }

    if (!customerName.trim()) {
      return toast.error('Please enter your full name');
    }
    const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 11) {
      return toast.error('Please enter a valid 11-digit mobile number');
    }
    if (!deliveryAddress.trim()) {
      return toast.error('Please provide your complete delivery address');
    }

    try {
      const payload: any = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryInstructions: deliveryInstructions.trim(),
        productID: product._id,
        productName: product.name,
        productThumbnail: product.thumbnail,
        variantID: product.variantID,
        variantName: product.variantName,
        quantity: 1,
        regularPrice: product.regularPrice || basePrice,
        discountedPrice: totalPerDelivery,
        deliveryFee: 0,
        totalPerDelivery: totalPerDelivery,
        frequency: frequency,
        preferredDeliveryDay: preferredDay,
        paymentPreference: 'cod',
        userID: (session?.user as any)?.id || (session?.user as any)?._id,
      };

      await createSubscription(payload).unwrap();
      setIsSuccess(true);
      toast.success('Your subscription has been confirmed successfully!');
    } catch (err: any) {
      toast.error(err?.data?.message || 'Failed to create subscription, please try again');
    }
  };

  const handleWhatsAppConfirm = () => {
    const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '8801604321819';
    const message = encodeURIComponent(
      `Hello! I have placed a recurring subscription order:\n\n` +
      `📦 Package: ${product.name} ${product.variantName ? `(${product.variantName})` : ''}\n` +
      `🔄 Schedule: ${frequency === 'weekly' ? 'Weekly' : 'Monthly'} (${preferredDay})\n` +
      `💰 Amount Per Delivery: ৳${totalPerDelivery} (Cash on Delivery)\n` +
      `👤 Name: ${customerName}\n` +
      `📱 Phone: ${customerPhone}\n` +
      `📍 Address: ${deliveryAddress}\n\n` +
      `Please confirm my subscription schedule. Thank you!`
    );
    window.open(`https://wa.me/${rawNumber}?text=${message}`, '_blank');
  };

  const handleClose = () => {
    setIsSuccess(false);
    onClose();
  };

  const handleRedirectToLogin = () => {
    const returnUrl = typeof window !== 'undefined' ? window.location.href : '/';
    router.push(`/login?callbackUrl=${encodeURIComponent(returnUrl)}`);
  };

  const days =
    frequency === 'weekly'
      ? ['Every Friday (8 AM - 12 PM)', 'Every Sunday (9 AM - 1 PM)', 'Every Tuesday (9 AM - 1 PM)']
      : ['1st to 3rd of every month (Post-salary)', '5th to 7th of every month', '10th to 12th of every month', 'Mid-Month (15th to 18th)'];
  const per = frequency === 'weekly' ? 'week' : 'month';
  const saving = product.regularPrice > totalPerDelivery ? product.regularPrice - totalPerDelivery : 0;

  return (
    <div className="mm-overlay" onMouseDown={(e) => e.target === e.currentTarget && handleClose()}>
      <div role="dialog" aria-modal="true" aria-label="Subscribe" className="mm-dialog" style={{ maxWidth: 620, marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, padding: '28px 32px 20px', borderBottom: '1px solid var(--mm-line)' }}>
          <div>
            <div className="mm-eyebrow">Auto-delivery subscription</div>
            <h2 className="mm-serif" style={{ fontSize: 28, fontWeight: 600, margin: '6px 0 0' }}>
              {isSuccess ? 'You are subscribed' : 'Set up your subscription'}
            </h2>
          </div>
          <button type="button" className="mm-circle" onClick={handleClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        {/* কোন package */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '20px 32px', background: 'var(--mm-sage)' }}>
          <div style={{ position: 'relative', width: 72, height: 72, borderRadius: "var(--mm-r)", overflow: 'hidden', background: 'var(--mm-sage-2)', flex: 'none' }}>
            {product.thumbnail && <Image src={product.thumbnail} alt="" fill sizes="72px" className="object-cover" />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 17 }}>{product.name}</div>
            {product.idealFor && <div className="mm-cap">{product.idealFor}</div>}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="mm-serif" style={{ fontSize: 24, fontWeight: 600 }}>৳{totalPerDelivery.toLocaleString('en-US')}</div>
            <div className="mm-cap">per {per}</div>
          </div>
        </div>

        <div style={{ padding: '24px 32px 32px' }}>
          {isSuccess ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--mm-sage)', color: 'var(--mm-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
              </div>
              <p style={{ fontSize: 17, lineHeight: 1.6, margin: '16px 0 0' }}>
                Thanks, {customerName}. Your first box arrives on <b>{preferredDay}</b>. Pay ৳{totalPerDelivery.toLocaleString('en-US')} in cash each time.
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
                <button type="button" className="mm-btn mm-btn-l" style={{ flex: '1 1 200px' }} onClick={handleWhatsAppConfirm}>Confirm on WhatsApp</button>
                <button type="button" className="mm-btn mm-btn-d" style={{ flex: '1 1 160px' }} onClick={handleClose}>Done</button>
              </div>
            </div>
          ) : !isAuthenticated ? (
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 16, lineHeight: 1.6, color: 'var(--mm-text-2)', margin: 0 }}>Log in so we can save your schedule and address.</p>
              <button type="button" className="mm-btn mm-btn-d" style={{ marginTop: 20, width: '100%' }} onClick={handleRedirectToLogin}>Log in to subscribe</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <span className="mm-label">Delivery day</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {days.map((day) => (
                    <button key={day} type="button" className="mm-opt" aria-pressed={preferredDay === day} onClick={() => setPreferredDay(day)} style={{ fontSize: 14 }}>
                      {day}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                <label>
                  <span className="mm-label">Full name</span>
                  <input className="mm-field" value={customerName} onChange={(e) => setCustomerName(e.target.value)} autoComplete="name" required />
                </label>
                <label>
                  <span className="mm-label">Mobile number</span>
                  <input className="mm-field" type="tel" inputMode="numeric" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="01XXXXXXXXX" autoComplete="tel" required />
                </label>
              </div>
              <label>
                <span className="mm-label">Delivery address</span>
                <textarea className="mm-field" rows={2} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} placeholder="House, road, area" autoComplete="street-address" required />
              </label>
              <label>
                <span className="mm-label">Note for the rider (optional)</span>
                <input className="mm-field" value={deliveryInstructions} onChange={(e) => setDeliveryInstructions(e.target.value)} placeholder="e.g. call before coming" />
              </label>

              <div style={{ borderTop: '1px solid var(--mm-line)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ color: 'var(--mm-text-2)' }}>Every {per} · cash on delivery · free delivery</span>
                <span>
                  <span className="mm-serif" style={{ fontSize: 26, fontWeight: 600 }}>৳{totalPerDelivery.toLocaleString('en-US')}</span>
                  {saving > 0 && <span className="mm-cap" style={{ marginLeft: 8 }}>save ৳{saving.toLocaleString('en-US')}</span>}
                </span>
              </div>
              <button type="submit" className="mm-btn mm-btn-d" disabled={isLoading} style={{ width: '100%' }}>
                {isLoading ? 'Subscribing…' : 'Confirm subscription'}
              </button>
              <p className="mm-cap" style={{ textAlign: 'center', margin: 0 }}>Pause or cancel anytime from your profile.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
