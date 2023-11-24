import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import prisma from "@/lib/prisma";
import { AuthProvider } from "@prisma/client";

// utils
import { renewWebhook } from "@/lib/utils/googleCalendarUtils";

const LOGIN_URL = `${process.env.NEXTAUTH_URL}/api/auth/login`

export const authConfig: AuthOptions = {
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          email: { label: "email", type: "text", placeholder: "test@gmail.com" },
          password: { label: "Password", type: "password" }
        },
        async authorize(credentials) {
            const res = await fetch(LOGIN_URL, {
              method: "POST",
              body: JSON.stringify({
                email: credentials?.email,
                password: credentials?.password
              }),
              headers: { "Content-Type": "application/json" }
            })

            const user = await res.json()

            if (res.ok) {
              return user
            } else {
              if(user.errors) {
                const errors = user.errors;
                return new Error(errors.email || errors.password || errors.general);
              }
              return new Error("An unexpected error occurred during sign-in.");
            }
        }
      }),
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        authorization: {
          params: {
            scope: "openid email profile https://www.googleapis.com/auth/calendar",
            prompt: "consent",
            access_type: "offline",
            response_type: "code"
          }
        }
      })
    ],
    callbacks: {
      async jwt({token, user, account}) {
        if(account && account.provider.toLowerCase() === "google") {
          let user;
          user = await prisma.user.findUnique({
            where: {
              email: token.email as string,
            },
            include: {
              credentials: {
                  where: { 
                      type: "GOOGLE" 
                  },
                  take: 1, 
              },
          },
          });

          if(!user) {
            user = await prisma.user.create({
              data: {
                name: token.name as string,
                email: token.email as string,
                username: token.email?.split('@')[0].toLowerCase() as string,
                authProvider: account.provider.toUpperCase() as AuthProvider,
                providerId: token.email as string,
              }
            });
            token.id = user.id;
            token.email = user.email;
            token.providerId = user.providerId;
            token.authProvider = user.authProvider;

            await prisma.credential.create({
              data: {
                type: account.provider.toUpperCase(), 
                key: {
                  accessToken: account.access_token,
                  refreshToken: account.refresh_token,
                  accessTokenExpires: account.expires_at, 
                  scope: account.scope,
                  tokenType: account.token_type,
                  idToken: account.id_token,
                },
                userId: user.id,
              },
            });

            renewWebhook(user.id);
          } else {
            
          await prisma.credential.upsert({
            where: {
              id: user.credentials[0].id,
            },
            create: {
              type: account.provider.toUpperCase(), 
              key: {
                accessToken: account.access_token,
                refreshToken: account.refresh_token,
                accessTokenExpires: account.expires_at, 
                scope: account.scope,
                tokenType: account.token_type,
                idToken: account.id_token,
              },
              userId: user.id,
            },
            update: {
              key: {
                accessToken: account.access_token,
                refreshToken: account.refresh_token,
                accessTokenExpires: account.expires_at,
              },
            },
          });
          }
          return token;
      }

        return {...token, ...user};
      },

      async session({session, token}) {
        session.user = token as any;
        return session; 
      }
    },
    pages: {
        signIn: '/app/login',
    },
};
