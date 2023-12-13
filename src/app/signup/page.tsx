import { type NextPage } from "next";

import Image from 'next/image'
import SignupPage from "@/components/signup/sign-up";

const Signup: NextPage = () => {
    return (
    <div className="flex min-h-[100vh]">
        <section className="relative hidden lg:block bg-[#402680] w-1/3 overflow-hidden">
            <div 
            className="absolute"
            style={{
                width: '600px',
                height: '600px', 
                bottom: '0%',
            }}
            >
            <Image 
                src="/onboarding-vectors.svg"
                alt="Decorative background"
                layout="fill"
                objectFit="cover"
                priority
            />
            </div>
            <div className="mx-[41px]">
                <Image 
                src="/book-me-logo-v2.svg"
                alt="Book Me Logo"
                width={70}
                height={30}
                priority={true}
                className='mt-[52px]'
                />
                <div className="mt-[84px] max-w-[306px]">
                    <h3 className="text-3xl text-white font-bold">Sign Up & Come on in</h3>
                    <p className="mt-4 text-base font-normal text-[#b4aacd]">Sign up is simple, free and fast. One place to manage everything, and everyone.</p>
                </div>
            </div>
        </section>
        <div className="flex items-center mx-auto -mt-8 w-full lg:max-w-[555px]">
            <SignupPage />
        </div>
    </div>
    );
};

export default Signup;   
