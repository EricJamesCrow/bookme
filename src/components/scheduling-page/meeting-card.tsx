import Image from 'next/image';

const MeetingCard: React.FC = () => {
    return (
        <div className="w-full sm:w-[270px] lg:w-[357px] sm:h-[200px] border-t border-gray-calendar-300 transition cursor-pointer hover:bg-primary-50">
            <div className="m-6 mx-4 flex justify-between items-start">
                <div className="flex flex-col gap-4">
                    <div className="flex gap-2">
                        <Image
                        src='./ellipse.svg'
                        width={24}
                        height={24}
                        alt="30 Minute Meeting Icon"
                        />
                        <h2 className="text-base font-semibold">30 Minute Meeting</h2>
                    </div>
                    <p className="text-gray-calendar-600">Book Twice for 1 hour</p>
                </div>
                <Image
                src='./bold-arrow-right.svg'
                width={24}
                height={24}
                alt="Click to continue to John Doe's 30 Minute Meeting"
                />
            </div>
    </div>
    )
};

export default MeetingCard;