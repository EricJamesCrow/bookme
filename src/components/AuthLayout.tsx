/** @format */

import Image from "next/image";
import OnboardingSection from "@/components/signup/onboarding";
import { ReactNode } from "react";

const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <main className="flex min-h-[100vh] flex-col lg:flex-row">
      <OnboardingSection className="hidden lg:block min-w-[496px]" />
      <article className="flex items-center mx-auto lg:-mt-8 w-full lg:max-w-[555px]">
        <div className="w-full flex flex-col items-center px-6">
          <Image
            src="/book-me-logo.svg"
            alt="Book Me Logo"
            width={70}
            height={30}
            priority={true}
            className="mx-auto mt-8 lg:mt-0"
          />
          {children}
        </div>
      </article>
    </main>
  );
};

export default AuthLayout;
