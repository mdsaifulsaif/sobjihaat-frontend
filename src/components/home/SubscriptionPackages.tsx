
'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FiRepeat, FiCheck, FiShield, FiTruck, FiShoppingBag, FiPackage, FiCalendar, FiPauseCircle, FiStar } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { addToCart } from '@/redux/slices/cartSlice';
import SubscriptionModal from '@/components/shared/SubscriptionModal';
import toast from 'react-hot-toast';

interface Props {
  initialPackages?: any[];
  initialProducts?: any[];
}


export default function SubscriptionPackages({ initialPackages = [] }: Props) {
  const router = useRouter();
  const dispatch = useDispatch();

  const [selectedSubProduct, setSelectedSubProduct] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 1. Process dynamic packages directly from the database API
  const normalizedPackages = useMemo(() => {
    if (!initialPackages || initialPackages.length === 0) return [];

    return initialPackages.map((p: any) => {
      let catName = (p.category || '').trim();
      if (!catName) {
        if (p.boxType === 'cleaning') catName = 'Household & Cleaning';
        else if (p.boxType === 'vegetable' || p.boxType === 'vegetables') catName = 'Fresh Vegetables';
        else if (p.boxType === 'fruits' || p.boxType === 'fruit') catName = 'Organic Fruits';
        else if (p.boxType) {
          catName = p.boxType.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase());
        } else {
          catName = 'Curated Box';
        }
      } else if (catName.toLowerCase() === 'cleaning') {
        catName = 'Household & Cleaning';
      }

      const itemsList = Array.isArray(p.items)
        ? p.items.map((it: any) => {
          if (typeof it === 'string') return it;
          if (it && it.itemName) {
            return it.quantity ? `${it.itemName} (${it.quantity})` : it.itemName;
          }
          return 'Essential item';
        })
        : [p.shortDescription || 'Essential items included'];

      const regular = Number(p.regularPrice) || 0;
      const subPrice = Number(p.subscriptionPrice) || Math.round(regular * 0.92);
      const discount =
        p.discountPercent !== undefined && p.discountPercent > 0
          ? p.discountPercent
          : regular > 0 && regular > subPrice
            ? Math.max(0, Math.round(((regular - subPrice) / regular) * 100))
            : 0;

      return {
        _id: p._id,
        name: p.name,
        category: catName,
        boxType: p.boxType || 'general',
        sku: p.sku || 'SUB-BOX',
        thumbnail: p.thumbnail || '/images/monthly_cleaning_box.jpg',
        badge: p.badge || (discount > 0 ? `${discount}% OFF` : 'Popular Choice'),
        frequencyText:
          p.frequencyText ||
          (p.frequency === 'weekly' ? 'Every Week (1x)' : 'Every Month (1x)'),
        frequency: p.frequency || 'monthly',
        regularPrice: regular,
        subscriptionPrice: subPrice,
        salePrice: subPrice,
        subscriptionDiscountPercent: discount,
        items: itemsList,
        rawItems: p.items,
        idealFor: p.idealFor || p.shortDescription || 'Scheduled recurring doorstep delivery',
        status: p.status || 'active',
        isPinnedToHome: Boolean(p.isPinnedToHome),
        sortOrder: p.sortOrder !== undefined ? Number(p.sortOrder) : 999,
      };
    });
  }, [initialPackages]);

  // 2. Distinct categories ordered by admin priority (pinned first, then lowest sortOrder)
  const availableCategories = useMemo(() => {
    const catMap = new Map<string, { isPinned: boolean; minOrder: number }>();

    normalizedPackages.forEach((pkg) => {
      if (!pkg.category) return;
      const existing = catMap.get(pkg.category);
      const isPinned = Boolean(pkg.isPinnedToHome);
      const order = typeof pkg.sortOrder === 'number' ? pkg.sortOrder : 999;

      if (!existing) {
        catMap.set(pkg.category, { isPinned, minOrder: order });
      } else {
        catMap.set(pkg.category, {
          isPinned: existing.isPinned || isPinned,
          minOrder: Math.min(existing.minOrder, order),
        });
      }
    });

    const sorted = Array.from(catMap.entries()).sort((a, b) => {
      if (a[1].isPinned !== b[1].isPinned) {
        return a[1].isPinned ? -1 : 1;
      }
      return a[1].minOrder - b[1].minOrder;
    });

    return sorted.map(([cat]) => cat);
  }, [normalizedPackages]);

  // 3. Default category selection (top prioritized category)
  const defaultCategory = useMemo(() => {
    return availableCategories[0] || '';
  }, [availableCategories]);

  const [activeTab, setActiveTab] = useState<string>('');

  useEffect(() => {
    if (defaultCategory && (!activeTab || !availableCategories.includes(activeTab))) {
      setActiveTab(defaultCategory);
    }
  }, [defaultCategory, availableCategories, activeTab]);

  // 4. Filter packages based on active category tab (sorted left to right from lowest to highest price)
  const displayedPackages = useMemo(() => {
    const selected = activeTab || defaultCategory;
    const pkgs = selected
      ? normalizedPackages.filter((p) => p.category === selected)
      : normalizedPackages;

    // Sort ascending by price (choto theke boro)
    return [...pkgs].sort((a, b) => {
      const priceA = Number(a.salePrice || a.subscriptionPrice || a.regularPrice) || 0;
      const priceB = Number(b.salePrice || b.subscriptionPrice || b.regularPrice) || 0;
      return priceA - priceB;
    });
  }, [normalizedPackages, activeTab, defaultCategory]);


  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    normalizedPackages.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [normalizedPackages]);

  const handleOpenSubscribe = (pkg: any) => {
    setSelectedSubProduct(pkg);
    setIsModalOpen(true);
  };

  // One-time buy directly adds to cart and proceeds to checkout
  const handleOneTimeBuy = (pkg: any) => {
    dispatch(
      addToCart({
        id: pkg._id,
        productID: pkg._id,
        name: pkg.name,
        price: pkg.regularPrice,
        mrp: pkg.regularPrice,
        image: pkg.thumbnail,
        category: pkg.category,
        quantity: 1,
      })
    );
    toast.success(`${pkg.name} added. Proceeding to checkout...`);
    router.push('/checkout');
  };

  if (!initialPackages || initialPackages.length === 0) {
    return null;
  }

  const benefits = [
    {
      icon: <FiCalendar />,
      title: 'Automated Schedule',
      text: 'Never worry about reordering essentials. Delivered to your door on time, every cycle.',
    },
    {
      icon: <FiTruck />,
      title: '100% Free Delivery',
      text: 'Every recurring subscription box ships free to your doorstep, always.',
    },
    {
      icon: <FiPauseCircle />,
      title: 'Skip or Pause Anytime',
      text: 'Travelling? Pause, skip or modify your delivery schedule in one click.',
    },
  ];

  return (
    <section className="relative overflow-hidden bg-gray-50 py-14 sm:py-20" id="subscriptions">
      {/* Soft background accents */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-[var(--color-primary)]/[0.06] blur-3xl" />
      </div>

      <div className="container relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-primary)]">
            <FiRepeat size={12} />
            Auto-Delivery &amp; Subscriptions
          </span>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Curated Subscription{' '}
            <span className="text-[var(--color-primary)]">Packages</span>
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
            Pick a box, set your schedule, and relax. Fresh essentials arrive at your door
            with <span className="font-semibold text-gray-800">free delivery</span>, every time.
          </p>

          {/* Category Tabs */}
          {availableCategories.length > 0 && (
            <div className="mt-7 flex justify-center">
              <div
                role="tablist"
                className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-white p-1.5"
              >
                {availableCategories.map((cat) => {
                  const isActive = activeTab === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(cat)}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all sm:px-5 sm:py-2.5 sm:text-sm ${isActive
                          ? 'bg-[var(--color-primary)] text-white shadow-md shadow-[var(--color-primary)]/25'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${isActive ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-500'
                          }`}
                      >
                        {categoryCounts[cat] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {displayedPackages.length === 0 ? (
          <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-2xl text-gray-400">
              <FiPackage />
            </div>
            <h4 className="text-base font-bold text-gray-800">No Subscription Boxes Available</h4>
            <p className="text-xs text-gray-500">
              There are currently no active subscription packages in this category. Please check
              back soon or explore other categories.
            </p>
          </div>
        ) : (
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {displayedPackages.map((pkg, idx) => {
              // Only ONE card should ever have the "Most Popular" badge:
              // 1. If admin pinned exactly 1 package, that specific package gets it.
              // 2. Otherwise (if all or none are pinned), only the middle package (Smart Plan, idx 1) gets it.
              const pinnedCount = displayedPackages.filter((p) => p.isPinnedToHome).length;
              const isFeatured =
                pinnedCount === 1
                  ? Boolean(pkg.isPinnedToHome)
                  : idx === 1 || (displayedPackages.length < 3 && idx === 0);
              const cycle = pkg.frequency === 'weekly' ? 'week' : 'month';


              return (
                <article
                  key={pkg._id}
                  className={`group relative flex flex-col overflow-hidden rounded-3xl border-2 border-transparent bg-white transition-all duration-300 hover:border-[var(--color-primary)] ${isFeatured ? 'lg:-translate-y-2' : 'hover:-translate-y-1'
                    }`}
                >
                  {/* Image header */}
                  <button
                    type="button"
                    onClick={() => handleOpenSubscribe(pkg)}
                    aria-label={`View details of ${pkg.name}`}
                    className="relative block h-48 w-full cursor-pointer overflow-hidden bg-gray-100 text-left sm:h-52"                  >
                    {pkg.thumbnail ? (
                      <Image
                        src={pkg.thumbnail}
                        alt={pkg.name}
                        fill
                        sizes="(min-width: 1024px) 384px, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-full w-full bg-gradient-to-br from-[var(--color-primary)] to-gray-900" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    {/* Top chips */}
                    <div className="absolute left-3.5 right-3.5 top-3.5 flex items-start justify-between gap-2">
                      <span className="bg-[#EA4335] text-white text-[11px] sm:text-xs font-bold px-3 py-1 rounded-md shadow-sm tracking-wide">
                        {pkg.badge}
                      </span>
                      <span className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                        <FiRepeat size={11} />
                        {pkg.frequencyText}
                      </span>
                    </div>

                    {/* Bottom title */}
                    <div className="absolute bottom-3.5 left-4 right-4">
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
                        {pkg.category}
                      </span>
                      <h3 className="line-clamp-1 text-xl font-extrabold text-white drop-shadow">
                        {pkg.name}
                      </h3>
                    </div>
                  </button>

                  {isFeatured && (
                    <div className="absolute right-0 top-[11.25rem] z-10 hidden sm:top-[12.25rem] lg:block" />
                  )}

                  {/* Body */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    {isFeatured && (
                      <div className="-mt-1 mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--color-primary)]/10 px-2.5 py-1 text-[11px] font-bold text-[var(--color-primary)]">
                        <FiStar size={11} className="fill-current" />
                        Most Popular
                      </div>
                    )}

                    {/* Price */}
                    <div>
                      <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                        <span className="text-3xl font-extrabold leading-none tracking-tight text-gray-900">
                          ৳{pkg.salePrice}
                        </span>
                        <span className="pb-0.5 text-sm font-medium text-gray-500">/ {cycle}</span>
                        {pkg.regularPrice > pkg.salePrice && (
                          <span className="pb-0.5 text-sm text-gray-400 line-through">
                            ৳{pkg.regularPrice}
                          </span>
                        )}
                        {pkg.subscriptionDiscountPercent > 0 && (
                          <span className="ml-auto rounded-md bg-[var(--color-primary)]/10 px-2 py-1 text-[11px] font-bold text-[var(--color-primary)]">
                            Save {pkg.subscriptionDiscountPercent}%
                          </span>
                        )}
                      </div>
                      <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-gray-500">
                        {pkg.idealFor}
                      </p>
                    </div>

                    <div className="my-5 h-px bg-gray-100" />

                    {/* Items - Show ALL items without View More */}
                    <div className="flex-1">
                      <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
                        What&apos;s inside
                      </p>
                      <ul className="space-y-2.5">
                        {pkg.items.map((item: string, itemIdx: number) => (
                          <li
                            key={itemIdx}
                            className="flex items-start gap-2.5 text-[13px] font-medium text-gray-700"
                          >
                            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                              <FiCheck size={10} strokeWidth={3.5} />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>


                    {/* Delivery note */}
                    <div className="mt-5 flex items-center gap-2 rounded-xl bg-gray-50 px-3 py-2.5 text-xs text-gray-600">
                      <FiTruck size={14} className="shrink-0 text-[var(--color-primary)]" />
                      <span className="font-medium">Free doorstep delivery included</span>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 space-y-2">
                      <button
                        type="button"
                        onClick={() => handleOpenSubscribe(pkg)}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[var(--color-primary)]/25 transition-all hover:brightness-95 hover:shadow-lg active:scale-[0.98]"
                      >
                        <FiRepeat size={15} />
                        Subscribe Now
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOneTimeBuy(pkg)}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-transparent bg-gray-50 px-4 py-2.5 text-[13px] font-semibold text-gray-700 transition-all hover:border-[var(--color-primary)] hover:bg-white hover:text-[var(--color-primary)] active:scale-[0.98]"
                      >
                        <FiShoppingBag size={14} />
                        Buy once · ৳{pkg.regularPrice}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Benefits strip */}
        <div className="mx-auto mt-14 max-w-6xl overflow-hidden rounded-3xl border-2 border-transparent bg-white transition-all duration-300 hover:border-[var(--color-primary)]">
          <div className="grid grid-cols-1 divide-y divide-gray-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {benefits.map((b) => (
              <div key={b.title} className="flex items-start gap-4 p-6 sm:p-7">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary)]/10 text-lg text-[var(--color-primary)]">
                  {b.icon}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900">{b.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">{b.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 border-t border-gray-100 bg-gray-50 px-4 py-3 text-xs text-gray-500">
            <FiShield size={13} className="text-[var(--color-primary)]" />
            Cancel anytime. No hidden charges, no lock-in.
          </div>
        </div>
      </div>

      {/* Subscription Confirmation Modal */}
      <SubscriptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        product={selectedSubProduct}
      />
    </section>
  );
}