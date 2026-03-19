import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
    interface Session {
        user: {
            id: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
        };
        accessToken?: Record<string, unknown>;
    }

    interface User {
        id: string;
        name: string;
        email: string;
        avatar_url?: string;
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        id: string;
        picture?: string;
    }
}
