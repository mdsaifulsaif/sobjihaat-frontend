


"use client";

import { useState, useEffect } from 'react';
import { FaWhatsapp } from 'react-icons/fa';
import { usePathname } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/redux';
import { openMiniCart } from '@/redux/slices/cartSlice';
import { openMobileMenu } from '@/redux/slices/uiSlice';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '8801604321819';
const WHATSAPP_MESSAGE = 'হ্যালো, আমি একটি অর্ডার নিয়ে জানতে চাচ্ছি।';

const FloatingCartButton = () => {
    const dispatch = useAppDispatch();
    const pathname = usePathname();
    const { totalPrice, items, isMiniCartOpen, placingOrder } = useAppSelector((state) => state.cart);

    const isCheckoutPage = pathname === '/checkout';
    const isCartEmpty = items.length === 0;

    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    if (!mounted) return null;
    if (isMiniCartOpen) return null;

    const handleWhatsAppClick = () => {
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
        window.open(url, '_blank');
    };

    const handlePrimaryClick = () => {
        if (isCartEmpty) {
            dispatch(openMobileMenu());
        } else {
            dispatch(openMiniCart());
        }
    };

    const bag = (size: number) => (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
    );

    return (
        <>
            {/* desktop: ডান পাশে cart tab */}
            {!isCheckoutPage && !isCartEmpty && (
                <button type="button" onClick={() => dispatch(openMiniCart())} className="mm-fcart" data-cart-target aria-label={`Open cart, ${items.length} items`}>
                    {bag(24)}
                    <span style={{ fontSize: 13, opacity: 0.85 }}>{items.length} item{items.length === 1 ? '' : 's'}</span>
                    <span style={{ fontSize: 15, fontWeight: 700 }}>৳{Number(totalPrice).toLocaleString('en-US')}</span>
                </button>
            )}

            {/* mobile: নিচের বার */}
            <div className="mm-mbar">
                <button type="button" onClick={handleWhatsAppClick} className="mm-mbar-ic" aria-label="WhatsApp এ মেসেজ করুন">
                    <FaWhatsapp size={20} />
                </button>

                {isCheckoutPage ? (
                    <button type="submit" form="checkout-form" disabled={placingOrder} className="mm-btn mm-btn-d">
                        {placingOrder ? 'Confirming…' : 'Confirm order'}
                    </button>
                ) : (
                    <button type="button" onClick={handlePrimaryClick} className="mm-btn mm-btn-d">
                        {isCartEmpty ? 'Start shopping' : 'Order now'}
                    </button>
                )}

                <button type="button" onClick={() => dispatch(openMiniCart())} className="mm-mbar-ic" data-cart-target aria-label="Open cart">
                    {bag(20)}
                    {items.length > 0 && <span className="mm-badge" style={{ top: -4, right: -4 }}>{items.length}</span>}
                </button>
            </div>
        </>
    );
};

export default FloatingCartButton;
