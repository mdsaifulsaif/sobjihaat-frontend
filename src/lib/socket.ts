// lib/socket.ts
"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import toast from "react-hot-toast";
import { getSession, useSession } from "next-auth/react";

interface Notification {
  id: string;
  orderID: string;
  orderNumber: string;
  totalAmount: number;
  deliveryFee: number;
  riderCommission: number;
  deliveryAddress: {
    area: string;
    city: string;
    houseNo?: string;
    road?: string;
  };
  itemCount: number;
  paymentMethod: string;
  createdAt: string;
  read: boolean;
  timestamp: string;
  area?: string;
  type?: "rider-order" | "admin-order";
  customerName?: string;
  customerPhone?: string;
  riderCount?: number;
  availableRiders?: Array<{
    id: string;
    userID?: string;
    name: string;
    phone?: string;
    status?: string;
    areas?: string[];
  }>;
}

export const useSocket = () => {
  const { data: session, status } = useSession();

  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [riderAreas, setRiderAreas] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const socketRef = useRef<Socket | null>(null);
  const isInitialized = useRef(false);
  // ✅ riderAreas স্টেট সাথে সাথে আপডেট হয় না বলে socket callback এ পুরনো
  // ভ্যালু ধরে ফেলে (stale closure) — তাই একটা ref এ latest ভ্যালু রাখছি
  const riderAreasRef = useRef<string[]>([]);

  useEffect(() => {
    riderAreasRef.current = riderAreas;
  }, [riderAreas]);

  // ✅ Add notification with area filter
  const addNotification = (data: any) => {
    const notificationArea = data.area || data.deliveryAddress?.area || "Unknown";
    const riderCurrentAreas = riderAreasRef.current;

    console.log(`📍 Notification Area: ${notificationArea}`);
    console.log(`📍 Rider Areas: ${riderCurrentAreas.join(", ") || "Not set"}`);

    // ✅ rider এর assigned area থাকলে match চেক করো, admin (area খালি) হলে সব দেখাও
    if (riderCurrentAreas.length > 0) {
      const hasArea = riderCurrentAreas.some(
        (area) => area.toLowerCase() === notificationArea.toLowerCase(),
      );

      if (!hasArea) {
        console.log(`⛔ Notification ignored - Area mismatch: ${notificationArea}`);
        return;
      }
    }

    const newNotification: Notification = {
      id: data.orderID || data.orderId || Date.now().toString(),
      orderID: data.orderID || data.orderId,
      orderNumber: data.orderNumber || `ORD-${Date.now()}`,
      totalAmount: data.totalAmount || data.amount || 0,
      deliveryFee: data.deliveryFee || data.deliveryCharge || 0,
      riderCommission: data.riderCommission || data.commission || 0,
      deliveryAddress: data.deliveryAddress || { area: "Unknown", city: "Unknown" },
      itemCount: data.itemCount || data.items || 0,
      paymentMethod: data.paymentMethod || "cod",
      createdAt: data.createdAt || new Date().toISOString(),
      read: false,
      timestamp: new Date().toISOString(),
      area: notificationArea,
      type: data.type || "rider-order",
      customerName: data.customerName || "Customer",
      customerPhone: data.customerPhone || "N/A",
      availableRiders: data.availableRiders || [],
      riderCount: data.riderCount || 0,
    };

    setNotifications((prev) => {
      const exists = prev.some((n) => n.id === newNotification.id);
      if (exists) return prev;
      return [newNotification, ...prev];
    });
    setUnreadCount((prev) => prev + 1);

    const areaText = riderCurrentAreas.length > 0 ? ` in ${notificationArea}` : "";
    toast.success(
      `🆕 New Order${areaText}! #${newNotification.orderNumber} - ${newNotification.totalAmount} TK`,
      { duration: 5000, position: "top-right" },
    );

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      new Notification(`🆕 New Order${areaText}!`, {
        body: `Order #${newNotification.orderNumber} - ${newNotification.totalAmount} TK\n📍 Area: ${notificationArea}`,
        icon: "/rider-icon.png",
      });
    }

    try {
      const audio = new Audio("/notification.mp3");
      audio.play().catch(() => {});
    } catch (e) {
      // ignore
    }
  };

  useEffect(() => {
    if (isInitialized.current) return;
    if (status === "loading") return;

    // ✅ Login করা না থাকলে socket connect করার দরকার নেই
    if (status !== "authenticated" || !session?.user?.id) {
      setIsLoading(false);
      return;
    }

    // ✅ Vercel বা অন্য পরিবেশে socket disable করা থাকলে connect করবে না
    if (process.env.NEXT_PUBLIC_USE_SOCKET === "false") {
      console.log("ℹ️ Socket is disabled (NEXT_PUBLIC_USE_SOCKET === 'false')");
      setIsLoading(false);
      return;
    }

    const userID = session.user.id; // ✅ backend এর User._id — এটাই room match করার key
    const role = (session.user as any)?.role;

    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL ||
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/v1\/?$/, "") ||
      "http://localhost:5001";
    console.log("🔌 Connecting to socket server:", socketUrl);

    const socket = io(socketUrl, {
      transports: ["polling", "websocket"],
      withCredentials: true,
      // ✅ Backend socket এ JWT দিয়ে যাচাই হয় — প্রতিবার connect/reconnect এ fresh token
      auth: (cb: (data: Record<string, unknown>) => void) => {
        getSession()
          .then((s) => cb({ token: (s as any)?.accessToken }))
          .catch(() => cb({}));
      },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 10000,
      timeout: 10000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("✅ Socket connected with ID:", socket.id);
      setIsConnected(true);

      if (role === "admin") {
        socket.emit("admin-join", { adminID: userID });
        console.log(`👨‍💼 Emitted admin-join with ID: ${userID}`);
      } else {
        socket.emit("rider-join", { userID });
        console.log(`🏍️ Emitted rider-join with ID: ${userID}`);
      }
    });

    socket.on("disconnect", (reason) => {
      console.log("❌ Socket disconnected. Reason:", reason);
      setIsConnected(false);
      if (reason === "io server disconnect") {
        socket.connect();
      }
    });

    socket.on("connect_error", (error) => {
      console.warn("⚠️ Socket connect notice (retrying):", error?.message || error);
    });

    // ✅ backend rider-join handler নিজেই DB থেকে area খুঁজে এখানে পাঠায়
    socket.on("rider-join-ack", (data: any) => {
      console.log("✅ Rider join acknowledgment:", data);
      if (Array.isArray(data.areas)) {
        setRiderAreas(data.areas);
      }
    });

    socket.on("admin-join-ack", (data: any) => {
      console.log("✅ Admin join acknowledgment:", data);
    });

    socket.on("new-order-notification", (data: any) => {
      console.log("📢 New order notification received:", data);
      addNotification(data);
    });

    socket.on("admin-new-order-notification", (data: any) => {
      console.log("👨‍💼 Admin new order notification:", data);
      addNotification({ ...data, type: "admin-order" });
    });

    socket.on("admin-no-rider-available", (data: any) => {
      console.log("⚠️ No rider available:", data);
      toast.error(
        `⚠️ No rider available for order #${data.orderNumber} in ${data.area}`,
        { duration: 5000, position: "top-right" },
      );
    });

    socket.on("rider-status-change", (data: any) => {
      console.log("📡 Rider status change:", data);
    });

    setIsLoading(false);
    isInitialized.current = true;

    return () => {
      socket.disconnect();
      socketRef.current = null;
      isInitialized.current = false;
    };
  }, [status, session]);

  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === notificationId ? { ...notif, read: true } : notif)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  return {
    socket: socketRef.current,
    isConnected,
    notifications,
    unreadCount,
    riderAreas,
    riderId: session?.user?.id ?? null,
    isLoading,
    markAsRead,
    markAllAsRead,
    setNotifications,
    setUnreadCount,
  };
};