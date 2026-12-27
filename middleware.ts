import {withAuth} from "next-auth/middleware";

// Keep the public survey and custom login page reachable without a session.
export default withAuth({
  pages: {signIn: "/login"},
});

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
