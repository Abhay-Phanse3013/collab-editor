import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const protectedPaths = ['/dashboard', '/docs'];
const secret = () => new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'fallback-secret');

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    const isProtected = protectedPaths.some(p => pathname.startsWith(p));
    if (!isProtected) return NextResponse.next();

    // Next-auth stores the token in the session cookie
    const sessionToken =
        req.cookies.get('next-auth.session-token')?.value ||
        req.cookies.get('__Secure-next-auth.session-token')?.value;

    if (!sessionToken) {
        const signIn = new URL('/auth/signin', req.url);
        signIn.searchParams.set('callbackUrl', req.url);
        return NextResponse.redirect(signIn);
    }

    try {
        // Verify our custom HS256 token
        await jwtVerify(sessionToken, secret());
        return NextResponse.next();
    } catch {
        const signIn = new URL('/auth/signin', req.url);
        signIn.searchParams.set('callbackUrl', req.url);
        return NextResponse.redirect(signIn);
    }
}

export const config = {
    matcher: ['/dashboard', '/dashboard/:path*', '/docs/:path*'],
};
