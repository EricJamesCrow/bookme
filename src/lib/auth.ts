/** @format */

import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

import prisma from "@/lib/prisma";

// utils
import { loginWithGoogle, refreshAccessToken } from "./utils/google-auth-utils";

// types
import { PrismaError } from "@lib/errors/prisma";
import { GoogleAccount, UserToken } from "@/lib/types/google"; // maybe use next-auth types instead

// The browser can read the session, so it must not hold any API tokens. The
// server keeps them in the encrypted cookie and in the database.
function withoutTokens(token: any) {
  const { accessToken, accessTokenExpiration, refreshToken, ...user } = token;
  return user;
}

const LOGIN_URL = `${process.env.NEXTAUTH_URL}/api/auth/login`;

export const authConfig: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "email", type: "text", placeholder: "test@gmail.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const res = await fetch(LOGIN_URL, {
          method: "POST",
          body: JSON.stringify({
            email: credentials?.email,
            password: credentials?.password,
          }),
          headers: { "Content-Type": "application/json" },
        });

        const user = await res.json();

        if (res.ok) {
          return user;
        }

        if (user.errors) {
          const errors = user.errors;
          throw new Error(errors.email || errors.password || errors.general);
        }
        throw new Error("An unexpected error occurred during sign-in.");
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      authorization: {
        params: {
          scope:
            "openid email profile https://www.googleapis.com/auth/calendar",
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
  ],
  callbacks: {
    // Signup does not verify the email address, so a stranger can hold an
    // account with someone else's address. Do not add a Google calendar to it.
    async signIn({ user, account }) {
      if (account?.provider !== "google" || !user.email) return true;

      const existing = await prisma.user.findUnique({
        where: { email: user.email },
        select: {
          authProvider: true,
          credentials: { where: { type: "GOOGLE" }, take: 1 },
        },
      });
      if (
        existing?.authProvider === "CREDENTIALS" &&
        existing.credentials.length === 0
      ) {
        return `/login?email=${encodeURIComponent(user.email)}&provider=CREDENTIALS`;
      }
      return true;
    },

    async jwt({ token, user, account }) {
      if (account && account.provider.toLowerCase() === "google") {
        try {
          return loginWithGoogle(account as GoogleAccount, token as UserToken);
        } catch (error) {
          if (error instanceof PrismaError) {
            console.error(error);
            throw error;
          }
          console.error("Error logging in with Google: ", error);
          throw error;
        }
      }
      return { ...token, ...user };
    },

    async session({ session, token }) {
      if (token.authProvider === "GOOGLE") {
        try {
          const user = await refreshAccessToken(token as UserToken);
          session.user = withoutTokens(user);
          console.log("Refreshed access token");
          return session;
        } catch (error) {
          console.error("Error refreshing access token: ", error);
          throw error;
        }
      }
      session.user = withoutTokens(token);
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/auth/error",
  },
};

// The API routes and the tRPC server import the same config under this name.
export const authOptions = authConfig;
