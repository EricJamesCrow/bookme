import { type NextPage } from "next";
import SignupPage from "@/components/signup/sign-up";

// components
import OnboardingSection from "@/components/signup/onboarding";

const Signup: NextPage = () => {
    return (
        <main className="flex min-h-[100vh] flex-col lg:flex-row">
            <OnboardingSection className="hidden lg:block min-w-[496px]"/>
            <article className="flex items-center mx-auto lg:-mt-8 w-full lg:max-w-[555px]">
                <SignupPage />
            </article>
        </main>
        );
};

export default Signup;   
