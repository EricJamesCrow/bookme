import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import prisma from "@/lib/prisma";

export const authConfig: AuthOptions = {
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          email: { label: "email", type: "text", placeholder: "test@gmail.com" },
          password: { label: "Password", type: "password" }
        },
        async authorize(credentials, req) {
          const res = await fetch(`${process.env.NEXTAUTH_URL}/api/login`, {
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
            throw new Error(user.error || "Invalid username or password");
          }
        }
      }),
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        authorization: {
          params: {
            scope: "openid email https://www.googleapis.com/auth/calendar",
            prompt: "consent",
            access_type: "offline",
            response_type: "code"
          }
        }
      })
    ],
    callbacks: {
      async jwt({token, user, account, profile}) {
        if(user) {
          const existingUser = await prisma.user.findUnique({
            where: {
              email: user.email as string,
            }
          });

          if(!existingUser) {
            let newUser;
            switch(account?.provider) {
              case "google":
                newUser = await prisma.user.create({
                  data: {
                    email: user.email as string,
                    username: user.email?.split('@')[0].toLowerCase() as string,
                    authProvider: "GOOGLE",
                    providerId: profile?.sub,
                  }
                });
                break;
              case "microsoft":
                // TODO: ensure providerId is correct for Microsoft
                newUser = await prisma.user.create({
                  data: {
                    email: user.email as string,
                    username: user.email?.split('@')[0].toLowerCase() as string,
                    authProvider: "MICROSOFT",
                    providerId: profile?.sub,
                  }
                });
                break;
              default:
                throw new Error("Invalid provider");
            }
            token.id = newUser.id;
            token.email = newUser.email;
            token.providerId = newUser.providerId;
            token.authProvider = newUser.authProvider;
            console.log("Created new user" + token)
          } else {
            token.id = existingUser.id;
            token.email = existingUser.email;
            token.providerId = existingUser.providerId;
            token.authProvider = existingUser.authProvider;
            console.log("Found existing user" + token)
          }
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
