import Link from "next/link";

interface Props {
    isHovered: boolean;
    href: string;
    label: string;
    pathname: string;
    Icon: React.ComponentType<{ color: string }>;
    disabled?: boolean;
}

const NavBtn: React.FC<Props> = ({ 
    isHovered, 
    href, 
    pathname, 
    label, 
    Icon,
    disabled = false 
}) => {
    const isActive = pathname === href;

    return (
        <Link href={!disabled ? href : {}} className={`flex items-center gap-3 ${isActive ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg px-[8.5px] ${disabled ? 'text-gray-calendar-300 cursor-not-allowed' : 'hover:bg-primary-50 cursor-pointer'}`}>
            <div className="min-w-[16px]">
                <Icon 
                color={isActive ? '#6938EF' : disabled ? '#D0D5DD' : '#101828'}
                />
            </div>
            <span className={`truncate font-bold text-sm sm:opacity-100 ${isHovered ? 'opacity-100' : 'md:opacity-0'} lg:opacity-100 transition-opacity `}>{label}</span>
        </Link>
    )
}

export default NavBtn;