'use client';

import React, { useState, useEffect } from 'react';
import { useGetMeQuery, useUpdateProfileMutation } from '@/redux/api/authApi';
import { useGetAllAreasQuery } from '@/redux/api/areaApi';
import AccountSidebar from '@/components/account/AccountSidebar';
import MmSelect from '@/components/shared/MmSelect';
import { toast } from 'react-hot-toast';

const ProfilePage = () => {
  const { data, isLoading, refetch } = useGetMeQuery({});
  const { data: areasResponse, isLoading: isLoadingAreas } = useGetAllAreasQuery({});
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();

  const user = data?.data;
  const areas = (areasResponse?.data || []).filter((a: any) => a.isActive !== false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    addressLine: '',
    area: '',
    areaId: '',
    city: 'Barisal',
    state: 'Barisal',
    postalCode: '8200',
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phoneNumber: user.phoneNumber || '',
        addressLine: user.shippingAddress?.addressLine || '',
        area: user.shippingAddress?.area || '',
        areaId: user.shippingAddress?.areaId || '',
        city: 'Barisal',
        state: 'Barisal',
        postalCode: user.shippingAddress?.postalCode || '8200',
      });
      setPreviewUrl(user.avatar?.url || '');
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }
      setAvatarFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      toast.success('Photo selected. Press Save changes to apply.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const form = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        form.append(key, value.trim());
      }
    });
    if (avatarFile) {
      form.append('avatar', avatarFile);
    }

    try {
      await updateProfile(form).unwrap();
      toast.success('Profile saved');
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update profile');
    }
  };

  if (isLoading) {
    return (
      <main className="mm-wrap" style={{ padding: '56px 0 112px' }}>
        <div className="mm-card animate-pulse" style={{ height: 420 }} />
      </main>
    );
  }

  const selectedAreaId = formData.areaId || areas.find((a: any) => a.name === formData.area)?._id || '';

  return (
    <main className="mm-wrap" style={{ padding: '56px 0 112px' }}>
      <div className="mm-eyebrow">My account</div>
      <h1 className="mm-serif" style={{ fontSize: 'clamp(32px, 5vw, 44px)', lineHeight: 1.35, fontWeight: 600, margin: '12px 0 0' }}>Account profile</h1>
      <p style={{ margin: '8px 0 0', color: '#3E4A41', fontSize: 17 }}>Update your personal details and delivery address here.</p>

      <div className="mm-acct" style={{ marginTop: 56 }}>
        <AccountSidebar avatarUrl={previewUrl || undefined} onPickAvatar={handleAvatarChange} />

        <form onSubmit={handleSubmit}>
          <div className="mm-sh">
            <span className="mm-serif" style={{ fontSize: 15, color: 'var(--mm-muted)' }}>01</span>
            <h2 className="mm-serif" style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>Personal details</h2>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px 32px' }}>
            <div className="mm-uf">
              <label htmlFor="pf-fn">First name *</label>
              <input id="pf-fn" name="firstName" required value={formData.firstName} onChange={handleChange} placeholder="e.g. Saiful" autoComplete="given-name" />
            </div>
            <div className="mm-uf">
              <label htmlFor="pf-ln">Last name</label>
              <input id="pf-ln" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="e.g. Islam" autoComplete="family-name" />
            </div>
            <div className="mm-uf">
              <label htmlFor="pf-ph">Phone number *</label>
              <input id="pf-ph" type="tel" name="phoneNumber" required value={formData.phoneNumber} onChange={handleChange} placeholder="e.g. 01711223344" autoComplete="tel" />
            </div>
            <div className="mm-uf">
              <label htmlFor="pf-em">Email (registered)</label>
              <input id="pf-em" type="email" disabled value={user?.email || ''} placeholder="Cannot be changed" />
            </div>
          </div>

          <div style={{ height: 1, background: 'var(--mm-line)', margin: '56px 0' }} />

          <div className="mm-sh">
            <span className="mm-serif" style={{ fontSize: 15, color: 'var(--mm-muted)' }}>02</span>
            <h2 className="mm-serif" style={{ fontSize: 26, fontWeight: 600, margin: 0 }}>Default delivery address</h2>
            {formData.area && (
              <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 600, color: 'var(--mm-green)', background: '#DCE5D6', padding: '5px 14px', borderRadius: 999 }}>
                {formData.area}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '28px 32px' }}>
            <div className="mm-uf">
              <label htmlFor="pf-ar">Delivery area *</label>
              <MmSelect
                id="pf-ar"
                value={selectedAreaId}
                onChange={(v) => setFormData((prev) => ({ ...prev, areaId: v, area: areas.find((a: any) => a._id === v)?.name || '' }))}
                disabled={isLoadingAreas}
                placeholder={isLoadingAreas ? 'Loading areas…' : 'Select your area'}
                options={areas.map((a: any) => ({ value: a._id, label: a.name }))}
              />
            </div>
            <div className="mm-uf">
              <label htmlFor="pf-ct">City / coverage</label>
              <input id="pf-ct" disabled value="Barisal City (default)" />
            </div>
            <div className="mm-uf" style={{ flex: '1 1 100%' }}>
              <label htmlFor="pf-st">House, road and landmark</label>
              <input id="pf-st" name="addressLine" value={formData.addressLine} onChange={handleChange} placeholder="e.g. House #12, Road #4, holding or landmark" autoComplete="street-address" />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between', marginTop: 56 }}>
            <span className="mm-cap" style={{ fontSize: 14, maxWidth: 320, lineHeight: 1.5 }}>A complete profile makes delivery faster and smoother.</span>
            <button type="submit" className="mm-btn mm-btn-d" disabled={isUpdating}>
              {isUpdating ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default ProfilePage;
