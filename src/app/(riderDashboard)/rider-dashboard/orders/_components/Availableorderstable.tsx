"use client";

import { useState } from "react";
import DeliveryWhen from "@/components/shared/DeliveryWhen";
import {
  useGetAvailableOrdersQuery,
  useAcceptOrderMutation,
} from "@/redux/api/orderApi";
import { useGetMyRiderProfileQuery } from "@/redux/api/riderApi";
import { toast } from "react-hot-toast";
import {
  FiPackage,
  FiCheck,
  FiRefreshCw,
  FiCopy,
  FiPhone,
  FiAlertCircle,
  FiEye,
} from "react-icons/fi";
import { RiderOrder, getAreaLabel } from "@/types/rider-order.types";
import RiderOrderDetailsModal from "./RiderOrderDetailsModal";

const BRAND = "var(--color-primary)";

const PaymentBadge = ({ method }: { method: string }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide bg-gray-100 text-gray-600">
    {method === "cod" ? "COD" : method}
  </span>
);

const AvailableOrdersTable = () => {
  const [showAllAreas, setShowAllAreas] = useState(false);
  const [page, setPage] = useState(1);
  const [actingOrderId, setActingOrderId] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const {
    data: availableData,
    isLoading,
    isFetching,
    refetch,
  } = useGetAvailableOrdersQuery(
    { showAllAreas, page, limit: 10 },
    { pollingInterval: 15000 },
  );

  const { data: profileData } = useGetMyRiderProfileQuery(undefined);
  const rider = profileData?.data;
  // হাতে order থাকলে status "busy" — সেটাও online ধরা হয়
  const isOnline = !!rider?.status && rider.status !== "offline";

  const [acceptOrder, { isLoading: isAccepting }] = useAcceptOrderMutation();

  const orders: RiderOrder[] = Array.isArray(availableData?.data) ? availableData.data : [];
  const meta = availableData?.meta;
  const otherAreasLocked = meta?.otherAreasAllowed === false;
  const isBusy = isAccepting;

  const handleAccept = async (id: string) => {
    if (!isOnline) {
      toast.error("আগে অনলাইন হন! অর্ডার গ্রহণ করার আগে অনলাইন হওয়া আবশ্যক।");
      return;
    }
    setActingOrderId(id);
    try {
      await acceptOrder(id).unwrap();
      toast.success("Order accepted! Check 'My Orders' tab.");
      if (selectedOrderId === id) {
        setSelectedOrderId(null);
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to accept order");
    } finally {
      setActingOrderId(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied");
  };

  return (
    <div className="space-y-4">
      {/* Offline warning banner */}
      {!isOnline && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold px-4 py-3 rounded-sm shadow-xs">
          <FiAlertCircle size={16} className="text-amber-600 flex-shrink-0" />
          আপনি এখন অফলাইনে আছেন। কোনো অর্ডার গ্রহণ করতে দয়া করে উপরের টগল বাটনে ক্লিক করে আগে অনলাইন হন।
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-sm border border-gray-200 p-4 shadow-xs">
        {/* নিজের area তে order থাকলে অন্য area দেখা যায় না (server ও তাই মানে) */}
        <label className={`flex items-center gap-2 text-sm font-medium ${otherAreasLocked ? "text-gray-400 cursor-not-allowed" : "text-gray-600 cursor-pointer"}`}>
          <input
            type="checkbox"
            disabled={otherAreasLocked}
            checked={showAllAreas && !otherAreasLocked}
            onChange={(e) => {
              setShowAllAreas(e.target.checked);
              setPage(1);
            }}
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
          />
          Show all areas
          {otherAreasLocked && <span className="text-xs font-normal">(নিজের এলাকার অর্ডার আগে নিন)</span>}
        </label>

        <button
          onClick={() => refetch()}
          className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-md text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all cursor-pointer"
        >
          <FiRefreshCw className={isFetching ? "animate-spin" : ""} size={14} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div
              className="w-8 h-8 border-4 border-gray-200 rounded-full animate-spin"
              style={{ borderTopColor: BRAND }}
            />
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center">
            <FiPackage size={40} className="mx-auto text-gray-200 mb-4" />
            <p className="text-gray-500 font-medium">No available orders right now</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[1000px]">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[140px]">
                    Order
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[170px]">
                    Customer
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[180px]">
                    Items
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[110px]">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[130px]">
                    Your Earning
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[100px]">
                    Payment
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider min-w-[160px]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order: any) => (
                  <tr key={order._id} className="hover:bg-gray-50/50 transition-colors align-top">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        onClick={() => setSelectedOrderId(order._id)}
                        className="font-semibold text-left hover:underline cursor-pointer flex items-center gap-1.5"
                        style={{ color: BRAND }}
                        title="Click to view order details"
                      >
                        {order.orderNumber}
                        <FiEye size={13} className="opacity-70" />
                      </button>
                      <button
                        onClick={() => handleCopy(order.orderNumber)}
                        className="mt-1 text-[11px] text-gray-400 hover:text-gray-600 flex items-center gap-1 cursor-pointer"
                      >
                        <FiCopy size={11} /> Copy
                      </button>
                      <div><DeliveryWhen order={order} /></div>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800">{order.deliveryAddress?.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {getAreaLabel(order.deliveryAddress)}
                      </p>
                      <a
                        href={`tel:${order.deliveryAddress?.phone}`}
                        className="flex items-center gap-1 text-xs text-blue-600 font-bold mt-1 w-fit"
                      >
                        <FiPhone size={11} />
                        {order.deliveryAddress?.phone}
                      </a>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      <ul className="space-y-0.5">
                        {order.items.slice(0, 3).map((item: any, idx: number) => (
                          <li key={idx} className="whitespace-nowrap text-xs">
                            {item.productName} <span className="text-gray-400">x{item.quantity}</span>
                          </li>
                        ))}
                        {order.items.length > 3 && (
                          <li className="text-gray-400 text-xs">+{order.items.length - 3} more</li>
                        )}
                      </ul>
                    </td>

                    <td className="px-4 py-4 text-xs text-gray-500 whitespace-nowrap">
                      <p>Sub: ৳{order.subtotal}</p>
                      <p>Ship: ৳{order.shippingCharge}</p>
                      <p className="font-bold text-gray-800 text-sm mt-0.5">
                        Tot: ৳{order.totalAmount}
                      </p>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="inline-block bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-md">
                        <p className="font-bold text-sm">
                          ৳{order.riderCommission ?? 0}
                        </p>
                        {order.commissionPercentage && (
                          <p className="text-[10px] text-emerald-600">
                            {order.commissionPercentage}% commission
                          </p>
                        )}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <PaymentBadge method={order.paymentMethod} />
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedOrderId(order._id)}
                          className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 text-gray-700 rounded-md text-xs font-bold hover:bg-gray-100 transition-all cursor-pointer"
                          title="View Details"
                        >
                          <FiEye size={14} />
                          Details
                        </button>
                        <button
                          onClick={() => handleAccept(order._id)}
                          disabled={isBusy || !isOnline}
                          title={!isOnline ? "Go online first to accept orders" : "Accept Order"}
                          className="flex items-center gap-1 px-3 py-1.5 text-white rounded-md text-xs font-bold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          style={{ backgroundColor: BRAND }}
                        >
                          <FiCheck size={14} />
                          {actingOrderId === order._id && isAccepting ? "..." : "Accept"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && meta.totalPage > 1 && (
          <div className="px-5 py-4 border-t border-gray-100 flex justify-center gap-2 bg-gray-50/30">
            {Array.from({ length: meta.totalPage }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className="w-8 h-8 rounded-md text-sm font-medium transition-all cursor-pointer"
                style={
                  p === page
                    ? { backgroundColor: BRAND, color: "white" }
                    : { color: "#4B5563" }
                }
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ✅ Order Details Modal */}
      {selectedOrderId && (
        <RiderOrderDetailsModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          onAccept={handleAccept}
          isAccepting={actingOrderId === selectedOrderId && isAccepting}
          isOnline={isOnline}
        />
      )}
    </div>
  );
};

export default AvailableOrdersTable;