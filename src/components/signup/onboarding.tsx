import Image from 'next/image'
import Link from 'next/link'
import { cn } from "@/lib/utils"

const OnboardingSection: React.FC<{ className?: string }> = ({ className }) => {
    return (
    <section className={cn("relative bg-[#402680] w-1/3 overflow-hidden", className)}>
        <link rel="preload" href="/onboarding-emoji-2.svg" as="image" />
        <link rel="preload" href="/onboarding-emoji-1.svg" as="image" />
        <link rel="preload" href="/Outlook.svg" as="image" />
        <link rel="preload" href="/microsoft-outlook.svg" as="image" />
        <link rel="preload" href="/microsoft-office.svg" as="image" />
        <link rel="preload" href="/google-calendar.svg" as="image" />
        <link rel="preload" href="/clock.svg" as="image" />
        <link rel="preload" href="/video.svg" as="image" />
        <link rel="preload" href="/calendar-edit.svg" as="image" />
        <link rel="preload" href="/calendar-2.svg" as="image" />
        <link rel="preload" href="/book-me-logo-v2.svg" as="image" />
        <figure 
        className="absolute lg:w-[575px] lg:h-[50vh] bottom-0"
        >
        <Image 
            src="/onboarding-vectors.svg"
            alt="Decorative background"
            layout="fill"
            priority={true}
        />
        </figure>
        <div className="mx-[41px]">
            <header className="max-w-[70px]">
                <Link href="/" className='cursor-pointer'>
                    <Image 
                    src="/book-me-logo-v2.svg"
                    alt="Book Me Logo"
                    width={70}
                    height={30}
                    priority={true}
                    className='mt-[52px]'
                    />
                </Link>
            </header>
            <div className="mt-[84px] max-w-[320px]">
                <h1 className="text-3xl text-white font-bold">Sign Up & Come on in</h1>
                <p className="mt-4 text-base font-normal text-[#b4aacd]">Sign up is simple, free and fast. One place to manage everything, and everyone.</p>
            </div>
            <aside className="mt-[99px] relative">
                <Image
                alt="Emoji"
                src="/onboarding-emoji-1.svg"
                width={48}
                height={48}
                priority={true}
                className="absolute -top-10 ml-1 z-10"
                />
                <div className="flex gap-[22.47px]">
                    <div className="min-w-[250px] h-[80px] bg-white rounded-2xl flex gap-x-2 justify-center items-center">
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
                        <div className="flex justify-center items-center rounded-full w-12 h-12" style={{ backgroundColor: "rgba(21, 129, 216, 0.20)" }}>
                            <Image
                            alt="Outlook"
                            src="/Outlook.svg"
                            width={24}
                            height={24}
                            priority={true}
                            />
                        </div>
                        <div className="flex justify-center items-center rounded-full w-12 h-12 bg-primary-50">
                            <Image
                            alt="Microsoft Outlook"
                            src="/microsoft-outlook.svg"
                            width={24}
                            height={24}
                            priority={true}
                            />
                        </div>
                    </div>
                    <div>
                        <Image
                        alt="calendar-edit"
                        src="/calendar-edit.svg"
                        width={16}
                        height={16}
                        priority={true}
                        />
                        <div className="text-[10px] mt-3.5 leading-[15px] w-[140px]">
                            <h4 className="text-white font-bold">Connect your calendar</h4>
                            <p className="mt-1 text-[#b4aacd]">Link with your favorite calendar on the go</p>
                        </div>
                    </div>
                </div>
            </aside>
            <aside className="mt-[96px] relative w-[489px]">
                <Image
                alt="Emoji"
                src="/onboarding-emoji-2.svg"
                width={64}
                height={64}
                priority={true}
                className="absolute -top-12 left-[325px] ml-1 z-10"
                />
                <div className="flex gap-[22.47px] items-center">
                    <div>
                        <Image
                        alt="calendar-2"
                        src="/calendar-2.svg"
                        width={16}
                        height={16}
                        priority={true}
                        />
                        <div className="text-[10px] mt-3.5 leading-[15px] max-w-[140px]">
                            <h4 className="text-white font-bold">Book calendar</h4>
                            <p className="mt-1 text-[#b4aacd]">Schedule a session with your team</p>
                        </div>
                    </div>
                    <div className="min-w-[234px] max-w-[234px] h-[151px] bg-white rounded-2xl">
                        <div className="m-4">
                            <header className="font-semibold leading-[12px]">
                                <h2 className="text-[8px] text-gray-calendar-500">John Doe</h2>
                                <h3 className="text-xs text-gray-calendar-800">30 Minute Meeting</h3>
                            </header>
                            <div className="my-4 flex flex-col gap-0.5">
                                <div className="flex gap-1.5">
                                    <Image
                                        src="/clock.svg"
                                        alt="Clock image"
                                        width={12}
                                        height={12}
                                        priority={true}
                                    />
                                    <span className="text-gray-calendar-500 font-semibold text-[8px]">30 min</span>
                                </div>
                                <div className="flex gap-1.5 items-start">
                                    <Image
                                        src="/video.svg"
                                        alt="Video image"
                                        width={12}
                                        height={12}
                                        priority={true}
                                    />
                                    <span className="text-gray-calendar-500 font-semibold text-[8px] leading-[12px]">Web Conferencing details provided upon Confirmation</span>
                                </div>
                            </div>
                            <p className="text-[6px] text-calendar-gray-600">Book Twice for 1 hour</p>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    </section>
    )
}

export default OnboardingSection;