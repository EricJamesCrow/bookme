import Image from 'next/image';
import Link from 'next/link';

// components
import EllipseIcon from '@components/ui/ellipse-icon';

interface Props {
    username: string;
    title: string;
    slug: string;
    color: string;
    description?: string | null;
}

const MeetingCard: React.FC<Props> = ({ username, title, slug, color, description }) => {
    return (
        <Link href={`/${username}/${slug}`} className="w-full sm:w-[270px] lg:w-[357px] sm:h-[200px] border-t border-gray-calendar-300 transition cursor-pointer hover:bg-primary-50">
            <div className="m-6 mx-4 flex justify-between items-start">
                <div className="flex flex-col gap-4">
                    <div className="flex gap-2">
                        {/* <Image
                        src='./ellipse.svg'
                        width={24}
                        height={24}
                        alt={`${title} Icon`}
                        /> */}
                        <EllipseIcon color={color} />
                        <h2 className="text-base font-semibold">{title}</h2>
                    </div>
                    <p className="text-gray-calendar-600">{description}</p>
                </div>
                <Image
                src='./bold-arrow-right.svg'
                width={24}
                height={24}
                alt="Click to continue to John Doe's 30 Minute Meeting"
                />
            </div>
    </Link>
    )
};

export default MeetingCard;