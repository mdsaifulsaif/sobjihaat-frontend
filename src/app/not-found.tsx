import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mm-state">
      <div className="mm-state-box">
        <p className="mm-state-code">404</p>
        <h1 className="mm-state-title">Page not found</h1>
        <p className="mm-state-text">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mm-state-actions">
          <Link href="/" className="mm-btn mm-btn-d">
            Go home
          </Link>
          <Link href="/search" className="mm-btn mm-btn-l">
            Search products
          </Link>
        </div>
      </div>
    </main>
  );
}
