export type Key = {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number;
    scope: string;
    tokenType: string;
    idToken: string;
}

export type GoogleAccount = {
    provider: string;
    type: string;
    providerAccountId: string;
    access_token: string;
    expires_at: number;
    refresh_token: string;
    scope: string;
    token_type: string;
    id_token: string;
  }

export type UserToken = {
    id: number;
    name: string;
    email: string;
    providerId: string;
    authProvider: string;
    accessToken: string;
    accessTokenExpiration: number;
    picture: string;
    sub: string;
  }