import NextAuth, { type AuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { SignJWT, jwtVerify } from 'jose';
import type { JWT, JWTEncodeParams, JWTDecodeParams } from 'next-auth/jwt';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const getSecret = () => new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'fallback-secret');

// Custom encode: plain HS256 JWT so the backend can verify it with jwtVerify
async function encode(params: JWTEncodeParams): Promise<string> {
    const { token = {} } = params;
    return new SignJWT(token as Record<string, unknown>)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(getSecret());
}

// Custom decode: verify the plain HS256 JWT
async function decode(params: JWTDecodeParams): Promise<JWT | null> {
    const { token: rawToken } = params;
    if (!rawToken) return null;
    try {
        const { payload } = await jwtVerify(rawToken, getSecret());
        return payload as JWT;
    } catch {
        return null;
    }
}

const authOptions: AuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                email: { label: 'Email', type: 'email' },
                password: { label: 'Password', type: 'password' },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) return null;
                try {
                    const res = await fetch(`${API_URL}/api/users/verify-credentials`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email: credentials.email,
                            password: credentials.password,
                        }),
                    });
                    if (!res.ok) return null;
                    return res.json();
                } catch {
                    return null;
                }
            },
        }),
    ],
    session: { strategy: 'jwt' },
    jwt: { encode, decode },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.name = user.name;
                token.email = user.email;
                token.picture = (user as any).avatar_url;
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.user.id = token.id as string;
                session.accessToken = token as Record<string, unknown>;
            }
            return session;
        },
    },
    pages: {
        signIn: '/auth/signin',
        newUser: '/auth/signup',
        error: '/auth/signin',
    },
    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST, authOptions };
