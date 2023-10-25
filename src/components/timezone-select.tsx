import Image from "next/image";

const TimezoneSelect: React.FC = () => {
    return (
        <div>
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
    )
}

export default TimezoneSelect;