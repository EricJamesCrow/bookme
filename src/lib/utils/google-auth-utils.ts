import { google } from 'googleapis';
import prisma from "@/lib/prisma";
import { Credential } from '@prisma/client/edge';

// types
import { AuthProvider } from "@prisma/client/edge";
import { GoogleAccount, UserToken, Key } from "@/lib/types/google";
import { type TokenSet } from "next-auth";

// utils
import { renewWebhook } from "@/lib/utils/google-calendar-utils";

// errors
import { GoogleError, GoogleErrorPayload } from '@lib/errors/google';
import { PrismaError, PrismaErrorPayload } from '@lib/errors/prisma';

async function fetchUserGoogleCredentials(userId: number) {
    try {
        const userWithGoogleCredential = await prisma.user.findUnique({
            where: {
                id: userId,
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
    
        if (!userWithGoogleCredential || userWithGoogleCredential.credentials.length === 0) {
            return { credentials: null, key: null, userWithGoogleCredential: null };
        }
    
        const credentials = userWithGoogleCredential.credentials[0];
    
        const key = credentials.key as unknown as Key;
    
        return { credentials, key, userWithGoogleCredential };
    } catch (error) {
        console.error(error);
        const errorResponse: PrismaErrorPayload = {
            message: 'Error with Prisma while fetching Google credentials.',
            status: 500,
            service: 'Prisma',
            location: '@lib/utils/googleAuthUtils.ts, fetchUserGoogleCredentials()',
            details: error,
        }
        throw new PrismaError(errorResponse);
    }
}

// initialize google auth with refresh token, updates the refresh token if needed
async function initGoogleAuthWithRefresh(credentials: Credential, key: Key) {
    if(!credentials || !key) {
        const errorResponse: GoogleErrorPayload = {
            message: 'Google credentials not provided for user.',
            status: 404,
            service: 'Google Auth',
            location: '@lib/utils/google-auth-utils.ts, initGoogleAuthWithRefresh()',
            details: 'Credentials or key is null.',
        };
        throw new GoogleError(errorResponse);
    }

    if(key.accessTokenExpires * 1000 < Date.now()) {
        try {
            const refresh_token = key.refreshToken;
            // https://accounts.google.com/.well-known/openid-configuration
            // We need the `token_endpoint`.
            const response = await fetch("https://oauth2.googleapis.com/token", {
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID as string,
                client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
                grant_type: "refresh_token",
                refresh_token: refresh_token,
              }),
              method: "POST",
            })

            const tokens: TokenSet = await response.json()

            if (!response.ok) throw tokens

            const expires_in = tokens.expires_in as number;
            const accessToken = tokens.access_token;
            const accessTokenExpires = Math.floor(Date.now() / 1000 + expires_in);
            const refreshToken = tokens.refresh_token ?? key.refreshToken;
            key.accessToken = accessToken as string;
            key.accessTokenExpires = accessTokenExpires;
            key.refreshToken = refreshToken;
            // Update access_token in database
            const credential = await prisma.credential.update({
                where: { id: credentials.id },
                data: { 
                    key: {
                        ...key,
                        accessToken: accessToken,
                        accessTokenExpires: accessTokenExpires,
                        refreshToken: refreshToken,
                    },
                },
            });
            if(!credential) {
                const errorResponse: GoogleErrorPayload = {
                    message: 'Error updating Google credentials.',
                    status: 500,
                    service: 'Google Auth',
                    location: '@lib/utils/google-auth-utils.ts, initGoogleAuthWithRefresh()',
                    details: 'Credential is null.',
                };
                throw new GoogleError(errorResponse);
            }
          } catch (error) {
            if (error instanceof GoogleError) {
                throw error;
            }
            console.error("Error refreshing access token", error)
            const errorResponse: GoogleErrorPayload = {
                message: 'Error refreshing access token.',
                status: 500,
                service: 'Google Auth',
                location: '@lib/utils/google-auth-utils.ts, initGoogleAuthWithRefresh()',
                details: error,
            }
            throw new GoogleError(errorResponse);
          }
    }

    try {
        const auth = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.NEXTAUTH_URL
        );

        auth.setCredentials({ 
            access_token: key.accessToken, 
            refresh_token: key.refreshToken, 
            expiry_date: key.accessTokenExpires 
        });

        return auth;
    } catch (error) {
        console.error(error);
        const errorResponse: GoogleErrorPayload = {
            message: 'Error initializing Google Auth with access token.',
            status: 500,
            service: 'Google Auth',
            location: '@lib/utils/google-auth-utils.ts, initGoogleAuthWithRefresh()',
            details: error,
        }
        throw new GoogleError(errorResponse);
    }
}

async function loginWithGoogle(account: GoogleAccount, token: UserToken) {
    if (!token.email) {
        // Handle the error or throw an exception
        console.error('No email found in token.');
      }

    try {
        // TODO: Clean this up
        let user;
        user = await prisma.user.findUnique({
            where: {
                email: token.email,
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

            const userId = user.id;
            const days = [0, 6];
            const startTime = "1970-01-01T17:00:00.000Z";
            const endTime = "1970-01-01T07:30:00.000Z";

            await prisma.availability.create({
                data: {
                    userId,
                    days,
                    startTime,
                    endTime,
                }
            })

            token.id = user.id;
            token.email = user.email;
            token.providerId = user.providerId as string;
            token.authProvider = user.authProvider;
            renewWebhook(user.id);
        } else if (!user.credentials || user.credentials.length === 0) {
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
            token.id = user.id;
            token.email = user.email;
            token.providerId = user.providerId as string;
            token.authProvider = user.authProvider;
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
            token.id = user.id;
            token.email = user.email;
            token.providerId = user.providerId as string;
            token.authProvider = user.authProvider;
        }
        token.accessToken = account.access_token;
        token.accessTokenExpiration = account.expires_at;

        return token;
    } catch (error) {
        console.error(error)
        const errorResponse: PrismaErrorPayload = {
            message: 'Error with Prisma while logging in with Google.',
            status: 500,
            service: 'Prisma',
            location: '@lib/utils/googleAuthUtils.ts, loginWithGoogle()',
            details: error,
        }
        throw new PrismaError(errorResponse);
    }  
}

async function refreshAccessToken(token: UserToken) {
    if(token.accessTokenExpiration * 1000 < Date.now()) {
        console.log('Google access token expired, refreshing...')
        try {
            const { key, credentials } = await fetchUserGoogleCredentials(token.id);
            if(!key || !credentials) {
                const errorResponse: GoogleErrorPayload = {
                    message: 'No Google credentials found for user.',
                    status: 404,
                    service: 'Google Auth',
                    location: '@lib/utils/googleAuthUtils.ts, refreshAccessToken()',
                    details: 'Key is null.',
                };
                throw new GoogleError(errorResponse);
            }
            const refresh_token = key.refreshToken;
            // https://accounts.google.com/.well-known/openid-configuration
            // We need the `token_endpoint`.
            const response = await fetch("https://oauth2.googleapis.com/token", {
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID as string,
                client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
                grant_type: "refresh_token",
                refresh_token: refresh_token,
              }),
              method: "POST",
            })

            const tokens: TokenSet = await response.json()

            if (!response.ok) throw tokens

            const expires_in = tokens.expires_in as number;
            const accessToken = tokens.access_token;
            const accessTokenExpires = Math.floor(Date.now() / 1000 + expires_in);
            const refreshToken = tokens.refresh_token ?? key.refreshToken;
            // Update access_token in database
            await prisma.credential.update({
                where: { id: credentials.id },
                data: { 
                    key: {
                        ...key,
                        accessToken: accessToken,
                        accessTokenExpires: accessTokenExpires,
                        refreshToken: refreshToken,
                    },
                },
            });

            return {
                ...token,
                accessToken: accessToken,
                accessTokenExpiration: accessTokenExpires,
                refreshToken: refreshToken,
            }
          } catch (error) {
            console.error("Error refreshing access token", error)
            return { ...token, error: "RefreshAccessTokenError" as const }
          }
        }
    
    return token;
}

export {
    fetchUserGoogleCredentials,
    initGoogleAuthWithRefresh,
    loginWithGoogle,
    refreshAccessToken,
}