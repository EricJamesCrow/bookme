import { type NextPage } from "next";
import Image from "next/image";
import Link from "next/link";

// image
import ChaarcoGoodJob from "/public/charco-good-job.png"

// components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const OnboardingSettings: NextPage = () => {
    return (
        <div className="w-full flex flex-col items-center px-6 py-20">
            <div>
                <div className="w-full max-w-[696px] rounded-xl border border-gray-200 bg-white shadow-md">
                <div className="flex justify-between md:items-start items-end p-8 pb-0">
                    <div className="text-gray-900">
                        <h2 className="text-xl font-bold mb-4">Welcome to Calendly Clone!</h2>
                        <p className="text-gray-700 mb-4 md:mb-0">We take the work out of connecting with others so you can accomplish more.</p>
                    </div>
                    <div className="ml-4 flex-shrink-0">
                        <Image src={ChaarcoGoodJob} alt="Onboarding Settings" width={200} height={200} />
                    </div>
                </div>

                    <hr className="border-t border-[#E4E7EC] h-0"/>
                    <div className="p-8">
                        <label className="block text-gray-900 mb-2 text-base font-bold">Create your Calendly URL</label>
                        <p className="text-gray-700 mt-2 text-sm">Choose a URL that describes you or your business in a concise way. Make it short and easy to remember so you can share links with ease.</p>
                        <div className="flex mt-4 items-center gap-3">
                            <span className="whitespace-nowrap font-semibold text-gray-900">calendly-clone-omega.vercel.app/</span>
                            <Input type="text" placeholder="jane.smith.mobbin@gmail.com" className="" />
                        </div>
                    </div>
                    <hr className="border-t border-[#E4E7EC] h-0"/>
                    <div className="p-8">
                        <label className="block text-gray-800 mb-2 text-md font-bold">Time zone</label>
                        <div className="flex gap-2">
                            <Image
                            src="/global.svg"
                            alt="Global Icon"
                            width={16}
                            height={16}
                            />
                            <label className="text-sm text-gray-900 font-normal">West Africa Time (22:06)</label>
                            <Image
                            src="/gray-arrow-down.svg"
                            alt="Arrow Down Icon"
                            width={9}
                            height={9}
                            />
                        </div>
                    </div>
                </div>
                <div className="flex items-center justify-end mt-4">
                    <Link href="/" className="text-gray-600 mr-4">Set up later</Link>
                    <Button className="rounded-3xl">Continue</Button>
            </div>
            </div>
        </div>

    )
};

export default OnboardingSettings;
