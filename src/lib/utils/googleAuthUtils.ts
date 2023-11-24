import { google } from 'googleapis';
import prisma from "@/lib/prisma";
import { Credential } from '@prisma/client';

// types
import { Key } from "@/lib/types/google";

// errors
import { GoogleError, GoogleErrorPayload } from '@lib/errors/google';

export async function fetchUserGoogleCredentials(userId: number) {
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
}

// initialize google auth with refresh token, updates the refresh token if needed
export async function initGoogleAuthWithRefresh(credentials: Credential, key: Key) {
    // TODO: needs to refresh the refresh token if needed
    if(!credentials || !key) {
        const errorResponse: GoogleErrorPayload = {
            message: 'Google credentials not provided for user.',
            status: 404,
            service: 'Google Auth',
            location: '@lib/utils/googleAuthUtils.ts, Line 47, initGoogleAuthWithRefresh()',
            details: 'Credentials or key is null.',
        };
        throw new GoogleError(errorResponse);
    }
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

    const currentTokens = auth.credentials;
    // Refresh the access token if needed
    if (currentTokens.access_token !== key.accessToken) {
        await prisma.credential.update({
            where: { id: credentials.id },
            data: { 
                key: {
                    ...key,
                    accessToken: currentTokens.access_token,
                    accessTokenExpires: currentTokens.expiry_date,
                    refreshToken: currentTokens.refresh_token || key.refreshToken,
                },
            },
        });
    }

    // // Listen for tokens refresh
    // auth.on('tokens', async (tokens) => {
    //     if (tokens.refresh_token) {
    //         // Save new refresh_token
    //         key.refreshToken = tokens.refresh_token;
    //     }
    //     // Save new access_token and expiry_date
    //     key.accessToken = tokens.access_token as string;
    //     key.accessTokenExpires = tokens.expiry_date as number;

    //     // Update credentials in database
    //     await prisma.credential.update({
    //         where: { id: credentials.id },
    //         data: { 
    //             key: key,
    //         },
    //     });
    // });

    return auth;
}
