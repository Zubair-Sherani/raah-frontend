import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedPaths = ['/profile/me', '/studio', '/notifications', '/admin'];
const authPaths = ['/signin', '/signup'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const refreshToken = req.cookies.get('refreshToken')?.value;
  const isProtected = protectedPaths.some((p) => pathname.startsWith(p)) ||
    /^\/competitions\/[^/]+\/submit$/.test(pathname) ||
    pathname === '/competitions/new';

  if (isProtected && !refreshToken) {
    const url = req.nextUrl.clone();
    url.pathname = '/signin';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  if (authPaths.some((p) => pathname.startsWith(p)) && refreshToken) {
    const url = req.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next|api|favicon.ico).*)'] };
