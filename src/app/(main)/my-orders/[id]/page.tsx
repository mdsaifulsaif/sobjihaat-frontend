"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useGetMyOrderByIdQuery } from "@/redux/api/orderApi";
import OrderDetailView from "@/components/account/OrderDetailView";

const OrderDetailsPage = () => {
  const { id } = useParams();
  const { data, isLoading, refetch } = useGetMyOrderByIdQuery(id as string);
  const order = data?.data;

  if (isLoading) {
    return (
      <main className="mm-wrap" style={{ paddingTop: 32, paddingBottom: 96, maxWidth: 1080 }}>
        <div className="mm-card animate-pulse" style={{ height: 140 }} />
        <div className="mm-card animate-pulse" style={{ height: 320, marginTop: 24 }} />
      </main>
    );
  }

  if (!order) {
    return (
      <main className="mm-wrap" style={{ padding: "96px 0", maxWidth: 560, textAlign: "center" }}>
        <h1 className="mm-serif" style={{ fontSize: 28, fontWeight: 600 }}>Order not found</h1>
        <p className="mm-cap" style={{ fontSize: 15, margin: "8px 0 20px" }}>This order does not exist or is not on your account.</p>
        <Link href="/my-orders" className="mm-ob pri">Back to my orders</Link>
      </main>
    );
  }

  return (
    <main className="mm-wrap" style={{ paddingTop: 32, paddingBottom: 96, maxWidth: 1080 }}>
      <nav aria-label="Breadcrumb" className="mm-cap" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/my-orders">My orders</Link>
        <span aria-hidden="true">/</span>
        <span style={{ color: "var(--mm-ink)", fontWeight: 600 }}>#{order.orderNumber}</span>
      </nav>
      <OrderDetailView
        order={order}
        refetch={refetch}
        backHref="/my-orders"
        allowCancel
        actions={
          <>
            {order.paymentMethod === "online" && order.paymentStatus === "unpaid" && order.status === "pending" && (
              <Link href={`/payment/pending?order=${encodeURIComponent(order.orderNumber)}`} className="mm-ob">Pay now</Link>
            )}
            <Link href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}`} className="mm-ob pri">Live tracking</Link>
          </>
        }
      />
    </main>
  );
};

export default OrderDetailsPage;
