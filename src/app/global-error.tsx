"use client";

// ✅ root layout নিজেই ভেঙে গেলে — তখন globals.css ও থাকে না, তাই style এখানেই
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#fff", color: "#17261E" }}>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ maxWidth: 440, textAlign: "center" }}>
            <h1 style={{ fontSize: 24, margin: "0 0 8px" }}>Something went wrong</h1>
            <p style={{ color: "#5C645B", lineHeight: 1.6, margin: "0 0 24px" }}>
              Please check your internet connection and try again.
            </p>
            <button
              type="button"
              onClick={reset}
              style={{ padding: "14px 28px", borderRadius: 999, border: 0, background: "#1F4D3A", color: "#F6F3EC", fontSize: 16, fontWeight: 600, cursor: "pointer" }}
            >
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
