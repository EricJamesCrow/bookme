import Image from 'next/image';


interface Props {
    showPreview: boolean;
    setShowPreview: React.Dispatch<React.SetStateAction<boolean>>;
    showEventDetails: boolean;
    setShowEventDetails: React.Dispatch<React.SetStateAction<boolean>>;
}

const EventDetails: React.FC<Props> = ({ 
    showPreview, 
    setShowPreview, 
    showEventDetails, 
    setShowEventDetails
}) => {
    return (
        <>
        <div className="flex flex-col gap-4 p-4 pb-0 md:pb-4 border-b border-gray-calendar-200">
            <button className="flex items-center gap-1.5 cursor-pointer h-[27px]">
                <Image
                src="/arrow-left.svg"
                alt="Go back"
                width={12}
                height={12}
                priority={true}
                />
                <span 
                onClick={() => setShowEventDetails(!showEventDetails)}
                className="underline text-[10px] text-gray-calendar-900">Event Type Summary</span>
            </button>
            <h3 className="font-bold text-lg">Event Details</h3>
            <div className="flex md:hidden gap-4">
                <button 
                onClick={() => setShowPreview(false)} 
                className={`h-7 pb-2 hover:border-b-2  ${!showPreview ? 'border-b-2 cursor-default border-primary text-gray-calendar-900' : 'border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900'}`}>Edit</button>
                <button 
                onClick={() => setShowPreview(true)}
                className={`h-7 pb-2 hover:border-b-2 ${showPreview ? 'border-b-2 cursor-default border-primary text-gray-calendar-900' : 'border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900'}`}>Preview</button>
            </div>
        </div>
        <div className="my-6 mx-4">
            <div>
                <div className="flex gap-2">
                    <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">Event Name</h3>
                    <Image
                    src="/info-circle-gray-400.svg"
                    alt="Info"
                    width={16}
                    height={16}
                    priority={true}
                    />
                </div>

            </div>
        </div>
        </>
    )
}

export default EventDetails;