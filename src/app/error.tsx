"use client";

import Link from "next/link";
import { useEffect } from "react";

// ✅ কোনো page এ হঠাৎ সমস্যা হলে (server না পাওয়া, data ভুল) সাদা Next error এর বদলে এটা
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mm-state">
      <div className="mm-state-box">
        <p className="mm-state-code">Oops</p>
        <h1 className="mm-state-title">Something went wrong</h1>
        <p className="mm-state-text">
          We couldn&apos;t load this page. It may be a slow connection or a short problem on our side.
        </p>
        <div className="mm-state-actions">
          <button type="button" className="mm-btn mm-btn-d" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="mm-btn mm-btn-l">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
