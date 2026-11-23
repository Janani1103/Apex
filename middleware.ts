import { NextRequest, NextResponse } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  CLIENT_COOKIE_NAME,
  verifyAdminJwt,
  verifyClientJwt,
} from './lib/jwtEdge';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Admin Login route
  if (pathname === '/admin/login') {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyAdminJwt(token);
      if (payload) {
        return NextResponse.redirect(new URL('/admin', req.url));
      }
    }
    return NextResponse.next();
  }

  // 2. Protect all /admin/* pages (CLIENT role is strictly blocked here)
  if (pathname.startsWith('/admin')) {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      const loginUrl = new URL('/admin/login', req.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
    const payload = await verifyAdminJwt(token);
    if (!payload) {
      const loginUrl = new URL('/admin/login', req.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 3. Protect all /api/admin/* endpoints (CLIENT role is strictly blocked here)
  if (pathname.startsWith('/api/admin')) {
    const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Valid Admin JWT cookie required.' },
        { status: 401 }
      );
    }
    const payload = await verifyAdminJwt(token);
    if (!payload) {
      return NextResponse.json(
        { error: 'Unauthorized: Admin session expired or invalid.' },
        { status: 401 }
      );
    }

    if (
      payload.role !== 'SUPER_ADMIN' &&
      (pathname.startsWith('/api/admin/settings') ||
        pathname.startsWith('/api/admin/audit-logs') ||
        req.method === 'DELETE')
    ) {
      return NextResponse.json(
        {
          error:
            'Forbidden: Only SUPER_ADMIN accounts are permitted to delete records, modify site settings, or access security audit trails.',
        },
        { status: 403 }
      );
    }

    return NextResponse.next();
  }

  // 4. Client Portal Login route
  if (pathname === '/portal/login') {
    const token = req.cookies.get(CLIENT_COOKIE_NAME)?.value;
    if (token) {
      const payload = await verifyClientJwt(token);
      if (payload) {
        return NextResponse.redirect(new URL('/portal/dashboard', req.url));
      }
    }
    return NextResponse.next();
  }

  // 5. Protect /portal/dashboard and any nested /portal/* routes
  if (pathname.startsWith('/portal')) {
    const token = req.cookies.get(CLIENT_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.redirect(new URL('/portal/login', req.url));
    }
    const payload = await verifyClientJwt(token);
    if (!payload || payload.role !== 'CLIENT') {
      return NextResponse.redirect(new URL('/portal/login', req.url));
    }
    return NextResponse.next();
  }

  // 6. Protect /api/portal/* (except /api/portal/login and /api/portal/logout)
  if (
    pathname.startsWith('/api/portal') &&
    pathname !== '/api/portal/login' &&
    pathname !== '/api/portal/logout'
  ) {
    const token = req.cookies.get(CLIENT_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Valid Client Portal JWT cookie required.' },
        { status: 401 }
      );
    }
    const payload = await verifyClientJwt(token);
    if (!payload || payload.role !== 'CLIENT') {
      return NextResponse.json(
        { error: 'Unauthorized: Client session expired or invalid.' },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*', '/portal/:path*', '/api/portal/:path*'],
};
