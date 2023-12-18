import Link from "next/link";

interface Props {
    href: string;
    label: string;
    pathname: string;
    Icon: React.ComponentType<{ color: string }>;
}

const NavBtn: React.FC<Props> = ({ href, pathname, label, Icon }) => {
    const isActive = pathname === href;

    return (
        <Link href={href} className={`flex items-center gap-3 ${isActive ? 'bg-primary-50 text-[#6938EF]' : 'bg-white text-black'} py-[8px] rounded-lg pl-[18px] cursor-pointer`}>
            <Icon 
            color={isActive ? '#6938EF' : '#101828'}
            />
            <span className="truncate font-bold text-sm">{label}</span>
        </Link>
    )
}

export default NavBtn;