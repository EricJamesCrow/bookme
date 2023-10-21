import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import prisma from "@/lib/prisma";

export const authConfig: AuthOptions = {
    providers: [
      CredentialsProvider({
        name: "Credentials",
        credentials: {
          username: { label: "Username", type: "text", placeholder: "jsmith" },
          password: { label: "Password", type: "password" }
        },
        async authorize(credentials, req) {
          const res = await fetch(`${process.env.NEXTAUTH_URL}/api/login`, {
            method: "POST",
            body: JSON.stringify({
              username: credentials?.username,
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
        const existingUser = await prisma.user.findUnique({
          where: {
            email: user.email as string,
          }
        });

        if(!existingUser) {
          switch(account?.provider) {
            case "google":
              await prisma.user.create({
                data: {
                  email: user.email as string,
                  name: user.name as string,
                  authProvider: "GOOGLE",
                  providerId: profile?.sub,
                }
              });
              break;
            case "microsoft":
              await prisma.user.create({
                data: {
                  email: user.email as string,
                  name: user.name as string,
                  authProvider: "MICROSOFT",
                  providerId: profile?.sub,
                }
              });
              break;
            default:
              throw new Error("Invalid provider");
        }
      }
        return {...token, ...user} ;
      },

      async session({session, token}) {
        session.user = token as any;
        return session; 
      }
    },
    pages: {
        signIn: '/',
    },
};
