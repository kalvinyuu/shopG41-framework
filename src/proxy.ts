import { type NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = request.headers.get("host") || "";

  // 1. Skip static files and API routes
  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api") ||
    url.pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 2. Local development root or production root
  const rootDomains = ["localhost:3000", "shopg41.com", "shopg41-framework.vercel.app"];
  const isRootDomain = rootDomains.includes(hostname);

  if (isRootDomain) {
    // Render from src/app/page.tsx
    return NextResponse.next();
  }

  // 3. Rewrite tenant domains to /[domain]/...
  // Example: tenant1.localhost:3000 -> /tenant1.localhost/...
  const domain = hostname.split(':')[0];

  url.pathname = `/${domain}${url.pathname}`;

  const response = NextResponse.rewrite(url);
  response.headers.set("x-tenant-domain", domain);
  return response;
}

export default function middleware(request: NextRequest) {
  return proxy(request);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
    '/(api|trpc)(.*)',
  ],
};
