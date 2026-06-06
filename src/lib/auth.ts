import { NextAuthOptions, getServerSession } from 'next-auth';
import { PrismaAdapter }                     from '@auth/prisma-adapter';
import CredentialsProvider                   from 'next-auth/providers/credentials';
import GitHubProvider                        from 'next-auth/providers/github';
import bcrypt                                from 'bcryptjs';
import { db }                                from './db';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db) as NextAuthOptions['adapter'],
  session: { strategy: 'jwt' },
  pages: {
    signIn:  '/login',
    newUser: '/dashboard',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email:    { label: 'Email',    type: 'email'    },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await db.user.findUnique({ where: { email: credentials.email } });
        if (!user || !user.password) return null;

        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) return null;

        return { id: user.id, email: user.email, name: user.name, image: user.image };
      },
    }),

    ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
      ? [GitHubProvider({
          clientId:     process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
        })]
      : []),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      return session;
    },
  },
};

export const getSession = () => getServerSession(authOptions);
export const requireSession = async () => {
  const session = await getSession();
  if (!session?.user?.id) throw new Error('Unauthenticated');
  return session;
};
