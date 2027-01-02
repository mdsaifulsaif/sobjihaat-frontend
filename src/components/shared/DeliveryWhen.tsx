import { deliveryWhen } from "@/lib/orderHours";

// rider/customer দের জন্য: order কবে দিতে হবে — পরের দিনের order আলাদা রঙে
export default function DeliveryWhen({
  order,
}: {
  order: { deliveryDate?: string | null; deliveryTime?: string | null; deliveryTimeEnd?: string | null };
}) {
  const { label, later } = deliveryWhen(order);
  return (
    <span
      className={`mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
        later ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800"
      }`}
    >
      {label}
    </span>
  );
}
