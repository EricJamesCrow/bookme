import { type NextPage } from "next";
import Image from 'next/image'
import SignupPage from "@/components/signup/sign-up";

// components
import OnboardingSection from "@/components/signup/onboarding";

const Signup: NextPage = () => {
    return (
    <main className="flex min-h-[100vh] flex-col xl:flex-row">
        <OnboardingSection className="hidden xl:block"/>
        <article className="flex items-center mx-auto xl:-mt-8 w-full xl:max-w-[555px]">
            <SignupPage />
        </article>
    </main>
    );
};

export default Signup;