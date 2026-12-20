import { Suspense } from "react";
import PaymentResult from "../_components/PaymentResult";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PaymentResult kind="success" />
    </Suspense>
  );
}
