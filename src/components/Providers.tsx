"use client";
import React, { ReactNode } from 'react';
import dynamic from 'next/dynamic';

const NextAuthSessionProvider = dynamic(() => import('next-auth/react').then((mod) => mod.SessionProvider), {
    ssr: true,
});

interface Props {
    children: ReactNode;
}

const Providers = ({ children }: Props) => {
    return (
        <NextAuthSessionProvider>
            {children}
        </NextAuthSessionProvider>
    );
}

export default Providers;