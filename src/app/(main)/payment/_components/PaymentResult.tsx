"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "react-hot-toast";
import { FiAlertTriangle, FiCheckCircle, FiPackage, FiRefreshCw, FiShoppingBag, FiXCircle } from "react-icons/fi";
import {
  useGetOrderPaymentStatusQuery,
  useInitOnlinePaymentMutation,
} from "@/redux/api/paymentApi";

type Kind = "success" | "fail" | "cancel" | "pending";

const COPY: Record<Kind, { title: string; text: string; icon: any; color: string }> = {
  success: {
    title: "Payment সফল হয়েছে!",
    text: "আপনার টাকা পেয়েছি। Order টি এখন প্রস্তুত করা হচ্ছে।",
    icon: FiCheckCircle,
    color: "var(--color-success)",
  },
  fail: {
    title: "Payment হয়নি",
    text: "টাকা কাটা হয়নি বা যাচাই করা যায়নি। আবার চেষ্টা করুন।",
    icon: FiXCircle,
    color: "var(--color-error)",
  },
  pending: {
    title: "Payment বাকি আছে",
    text: "এই order এর online payment এখনো হয়নি। নিচের button থেকে payment করুন।",
    icon: FiAlertTriangle,
    color: "var(--color-warning)",
  },
  cancel: {
    title: "Payment বাতিল করা হয়েছে",
    text: "আপনি payment বাতিল করেছেন। চাইলে আবার চেষ্টা করতে পারেন।",
    icon: FiAlertTriangle,
    color: "var(--color-warning)",
  },
};

const PaymentResult = ({ kind }: { kind: Kind }) => {
  const params = useSearchParams();
  const orderRef = params.get("order") || "";
  const { status: authStatus } = useSession();

  const { data, isFetching, refetch } = useGetOrderPaymentStatusQuery(orderRef, {
    skip: !orderRef || authStatus !== "authenticated",
  });
  const [initPayment, { isLoading: starting }] = useInitOnlinePaymentMutation();
  const order = data?.data;

  // ✅ redirect এর পরেও আসল অবস্থা server থেকে — success page এ unpaid দেখালে সেটাই সত্য
  const effective: Kind =
    order?.paymentStatus === "paid" ? "success" : kind === "success" ? "fail" : kind;
  const copy = order ? COPY[effective] : COPY[kind];
  const Icon = copy.icon;

  const retry = async () => {
    if (!order?._id) return;
    try {
      const res: any = await initPayment(order._id).unwrap();
      window.location.assign(res.data.gatewayUrl);
    } catch (err: any) {
      toast.error(err?.data?.message || "Payment শুরু করা যায়নি");
      refetch();
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 bg-[var(--color-surface)]">
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ color: copy.color, backgroundColor: `color-mix(in srgb, ${copy.color} 12%, transparent)` }}
        >
          <Icon size={40} />
        </div>

        <h1 className="text-2xl font-bold text-[var(--color-text-primary)] mb-2">{copy.title}</h1>
        <p className="text-sm text-[var(--color-text-secondary)] mb-6">{copy.text}</p>

        {orderRef && (
          <div className="bg-[var(--color-surface)] rounded-xl p-4 mb-6 text-sm text-left space-y-1">
            <p className="flex justify-between">
              <span className="text-[var(--color-text-muted)]">Order</span>
              <span className="font-semibold text-[var(--color-text-primary)]">#{orderRef}</span>
            </p>
            {order && (
              <>
                <p className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">মোট</span>
                  <span className="font-semibold text-[var(--color-text-primary)]">৳{order.totalAmount}</span>
                </p>
                <p className="flex justify-between">
                  <span className="text-[var(--color-text-muted)]">Payment</span>
                  <span className="font-semibold capitalize text-[var(--color-text-primary)]">{order.paymentStatus}</span>
                </p>
              </>
            )}
            {isFetching && <p className="text-xs text-[var(--color-text-muted)]">অবস্থা দেখা হচ্ছে...</p>}
          </div>
        )}

        {order?.canPay && (
          <p className="text-xs text-[var(--color-text-muted)] mb-4">
            নির্দিষ্ট সময়ের মধ্যে payment না হলে order টি নিজে থেকে বাতিল হয়ে যাবে।
          </p>
        )}

        <div className="space-y-3">
          {order?.canPay && (
            <button
              type="button"
              onClick={retry}
              disabled={starting}
              className="btn w-full text-white bg-[var(--color-primary)] disabled:opacity-60"
            >
              <FiRefreshCw className={starting ? "animate-spin" : ""} />
              আবার Payment করুন
            </button>
          )}
          <Link
            href="/my-orders"
            className="btn w-full bg-white border border-gray-200 text-[var(--color-text-primary)] hover:border-[var(--color-primary)]"
          >
            <FiPackage /> আমার Orders
          </Link>
          <Link href="/" className="btn w-full bg-white text-[var(--color-text-secondary)]">
            <FiShoppingBag /> কেনাকাটা চালিয়ে যান
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;
