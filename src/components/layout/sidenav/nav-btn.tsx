import Link from "next/link";

interface Props {
    isHovered: boolean;
    href: string;
    label: string;
    pathname: string;
    Icon: React.ComponentType<{ color: string }>;
}

const NavBtn: React.FC<Props> = ({ isHovered, href, pathname, label, Icon }) => {
    const isActive = pathname === href;

    return (
        <Link href={href} className={`flex items-center gap-3 ${isActive ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} hover:bg-primary-50 py-[8px] rounded-lg px-[8.5px] cursor-pointer`}>
            <div className="min-w-[16px]">
                <Icon 
                color={isActive ? '#6938EF' : '#101828'}
                />
            </div>
            <span className={`truncate font-bold text-sm sm:opacity-100 ${isHovered ? 'opacity-100' : 'md:opacity-0'} lg:opacity-100 transition-opacity `}>{label}</span>
        </Link>
    )
}

export default NavBtn;