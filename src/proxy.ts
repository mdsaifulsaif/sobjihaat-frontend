

import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/rider-dashboard/:path*",
    "/checkout/:path*",
    "/profile/:path*",
    "/my-orders/:path*",
    "/wishlist/:path*",
    "/rider-apply/:path*",
  ],
};