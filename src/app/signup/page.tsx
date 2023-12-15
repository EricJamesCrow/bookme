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
                <div className="mt-[99px] relative">
                    <Image
                    alt="Emoji"
                    src="/onboarding-emoji-1.svg"
                    width={48}
                    height={48}
                    priority={true}
                    className="absolute -top-10 ml-1 z-10"
                    />
                    <div id="container-for-supported-services" className="flex gap-[22.47px]">
                        <div className="w-[250px] h-[80px] bg-white rounded-2xl flex gap-x-2 justify-center items-center">
                            <div className="flex justify-center items-center rounded-full w-12 h-12" style={{ backgroundColor: "rgba(66, 133, 244, 0.10)" }}>
                                <Image
                                alt="Google Calendar"
                                src="/google-calendar.svg"
                                width={24}
                                height={24}
                                priority={true}
                                />
                            </div>
                            <div className="flex justify-center items-center rounded-full w-12 h-12" style={{ background: 'linear-gradient(180deg, rgba(255, 185, 0, 0.10) -5.7%, rgba(239, 132, 0, 0.10) 11.08%, rgba(226, 92, 1, 0.10) 24.9%, rgba(219, 68, 1, 0.10) 36.74%, rgba(216, 59, 1, 0.10) 43.65%)'}}>
                                <Image
                                alt="Microsoft Office"
                                src="/microsoft-office.svg"
                                width={24}
                                height={24}
                                priority={true}
                                />
                            </div>
                            <div className="flex justify-center items-center rounded-full w-12 h-12" style={{ backgroundColor: "rgba(21, 129, 216, 0.20);" }}>
                                <Image
                                alt="Microsoft Outlook"
                                src="/microsoft-outlook.svg"
                                width={24}
                                height={24}
                                priority={true}
                                />
                            </div>
                            <div className="flex justify-center items-center rounded-full w-12 h-12 bg-primary-50">
                                <Image
                                alt="Microsoft Teams"
                                src="/microsoft-teams.svg"
                                width={24}
                                height={24}
                                priority={true}
                                />
                            </div>

                        </div>
                        <div className="">
                            <Image
                            alt="calendar-edit"
                            src="/calendar-edit.svg"
                            width={16}
                            height={16}
                            priority={true}
                            />
                            <div className="text-[10px] mt-3.5 leading-[15px] max-w-[140px]">
                                <h4 className="text-white font-bold">Connect your calendar</h4>
                                <p className="mt-1 text-[#b4aacd]">Link with your favorite calendar on the go</p>
                            </div>
                        </div>
                    </div>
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
