'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import {
  useGetChatMessagesQuery,
  useSendMessageMutation,
  useSyncChatUserMutation,
} from '@/redux/api/chatApi';
import { useGetMeQuery } from '@/redux/api/authApi';

const QUICK_CHIPS = [
  '📦 আমার অর্ডার কখন ডেলিভারি হবে?',
  '🥬 আপনাদের পণ্য কতটা ফ্রেশ?',
  '🔄 মাসিক সাবস্ক্রিপশন বক্সের নিয়ম কি?',
  '💰 পেমেন্ট কিভাবে করবো?',
];

export default function WhatsAppLiveChat() {
  const { data: session } = useSession();
  const { data: meResponse } = useGetMeQuery(undefined, { skip: !session?.user });
  const userProfile = meResponse?.data;

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [sessionId, setSessionId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize or restore session ID from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      let stored = localStorage.getItem('sobjihaat_chat_session');
      if (!stored) {
        // ✅ আন্দাজ করা যায় না এমন ID (আগে Math.random 7 অক্ষর)
        stored =
          'sb_' +
          Array.from(window.crypto.getRandomValues(new Uint8Array(16)), (b) =>
            b.toString(16).padStart(2, '0'),
          ).join('');
        localStorage.setItem('sobjihaat_chat_session', stored);
      }
      setSessionId(stored);
    }
  }, []);

  // Poll messages every 3.5s when open, or every 15s when closed to update unread badge
  const { data: chatData } = useGetChatMessagesQuery(sessionId, {
    skip: !sessionId,
    pollingInterval: isOpen ? 3500 : 15000,
  });

  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  const [syncChatUser] = useSyncChatUserMutation();

  const messages = chatData?.data?.messages || [];
  const unreadCount = chatData?.data?.unreadByUser || 0;

  // Compute customer identity
  const rawFirstName =
    userProfile?.firstName ||
    (session?.user as any)?.firstName ||
    '';
  const rawLastName =
    userProfile?.lastName ||
    (session?.user as any)?.lastName ||
    '';
  const resolvedFullName =
    [rawFirstName, rawLastName].filter(Boolean).join(' ').trim() ||
    userProfile?.fullName ||
    (session?.user as any)?.name ||
    '';

  const customerPhone = userProfile?.phoneNumber || (session?.user as any)?.phoneNumber || '';
  const customerEmail = userProfile?.email || (session?.user as any)?.email || '';
  const userID = (session?.user as any)?.id || (session?.user as any)?._id || userProfile?._id || '';

  // Auto-sync customer identity to backend whenever user is logged in
  useEffect(() => {
    if (sessionId && (resolvedFullName || userID || customerEmail)) {
      syncChatUser({
        sessionId,
        customerName: resolvedFullName || undefined,
        customerPhone: customerPhone || undefined,
        customerEmail: customerEmail || undefined,
        userID: userID || undefined,
      }).catch(() => {});
    }
  }, [sessionId, resolvedFullName, userID, customerPhone, customerEmail, syncChatUser]);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || !sessionId || isSending) return;

    const pendingText = text;
    if (!textToSend) setInputText('');

    const customerName = resolvedFullName || 'Customer';

    try {
      await sendMessage({
        sessionId,
        text,
        customerName,
        customerPhone,
        customerEmail,
        userID,
      }).unwrap();
    } catch (err) {
      console.error('Failed to send message:', err);
      if (!textToSend) setInputText(pendingText);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatMessageTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const headset = (size: number) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
      <path d="M19 20c0 1-1.5 2-4 2h-2" />
    </svg>
  );

  return (
    <>
      {/* মোবাইলে নিচের বারের উপরে; cart drawer (z-50) এর পেছনে */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="লাইভ সাপোর্ট চ্যাট খুলুন"
          className="mm-chat-fab fixed bottom-[78px] right-3.5 md:bottom-6 md:right-6 z-30"
        >
          <span className="mm-chat-ico">{headset(20)}</span>
          <span className="hidden md:block" style={{ textAlign: 'left', lineHeight: 1.2 }}>
            <span style={{ display: 'block', fontSize: 12, opacity: 0.8 }}>লাইভ সাপোর্ট</span>
            <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>সহায়তা দরকার?</span>
          </span>
          {unreadCount > 0 && (
            <span className="mm-badge" style={{ position: 'absolute', top: -4, right: -4 }}>
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="লাইভ সাপোর্ট চ্যাট"
          className="mm-chat fixed bottom-[76px] left-2 right-2 sm:left-auto sm:bottom-6 sm:right-6 z-[999]"
        >
          <div className="mm-chat-head">
            <span className="mm-chat-ico" style={{ position: 'relative' }}>
              {headset(22)}
              <span className="mm-chat-dot" />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 17 }}>সাপোর্ট ডেস্ক</div>
              <div className="truncate" style={{ fontSize: 13, opacity: 0.8 }}>
                {resolvedFullName ? `লগইন: ${resolvedFullName}` : 'অনলাইন · সরাসরি চ্যাট'}
              </div>
            </div>
            <button type="button" className="mm-chat-x" onClick={() => setIsOpen(false)} aria-label="চ্যাট বন্ধ করুন">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <div className="mm-chat-body">
            <div className="mm-chat-msg">
              <span className="mm-chat-from">সাপোর্ট টিম</span>
              আসসালামু আলাইকুম! কোনো পণ্য, ডেলিভারি বা অর্ডার নিয়ে সাহায্য লাগলে নিচে লিখুন।
            </div>

            {messages.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="mm-cap" style={{ paddingLeft: 2 }}>দ্রুত প্রশ্ন</span>
                {QUICK_CHIPS.map((chip) => (
                  <button key={chip} type="button" className="mm-chat-chip" disabled={isSending} onClick={() => handleSend(chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, idx) => {
              const isUser = m.sender === 'user';
              return (
                <div key={m._id || idx} className={`mm-chat-msg${isUser ? ' mm-chat-me' : ''}`}>
                  {!isUser && <span className="mm-chat-from">{m.senderName || 'সাপোর্ট'}</span>}
                  <span style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.text}</span>
                  <span className="mm-chat-time">{formatMessageTime(m.createdAt)}</span>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="mm-chat-foot"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <div className="mm-search" style={{ flex: 1, height: 48 }}>
              <input
                type="text"
                aria-label="বার্তা"
                placeholder="আপনার বার্তা লিখুন…"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
            <button type="submit" className="mm-chat-send" disabled={!inputText.trim() || isSending} aria-label="বার্তা পাঠান">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>
            </button>
          </form>
        </div>
      )}
    </>
  );
}
