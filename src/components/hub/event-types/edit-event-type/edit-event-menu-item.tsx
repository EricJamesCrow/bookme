import Image from 'next/image';

interface Props {
    icon: string;
    title: string;
    subheading: string;
    description: string;
    onClick?: () => void;
}

const EditEventMenuItem: React.FC<Props> = ({ icon, title, subheading, description, onClick }) => {
    return (
    <button className="w-full bg-white hover:bg-muted transition" onClick={onClick}>
        <div className="p-5 border-b border-gray-calendar-200">
            <div className="flex justify-between">
                <div className="flex gap-3.5 items-start">
                    <Image
                    src={icon}
                    alt={icon + ' icon'}
                    width={16}
                    height={16}
                    priority={true}
                    />
                    <div className="flex flex-col items-start gap-4">
                        <h4 className="font-bold text-gray-calendar-900 leading-5">{title}</h4>
                        <span className="text-gray-calendar-700 font-medium">{subheading}</span>
                        <span className="text-gray-calendar-700 font-medium">{description}</span>
                    </div>
                </div>
                <div className="min-h-full flex items-center">
                    <Image
                    src="/arrow-right.svg"
                    alt="Click to view"
                    width={20}
                    height={20}
                    priority={true}
                    />
                </div>
            </div>
        </div>
    </button>
    )
}

export default EditEventMenuItem;