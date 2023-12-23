"use client";

import { useState } from "react";
import Image from "next/image";

const SettingsBtn: React.FC = () => {
    const [open, setOpen] = useState(false)
    return (
    <button className="flex items-center gap-1 cursor-pointer">
        <Image
        src="/setting-2.svg"
        alt="Setting Icon"
        width={16}
        height={16}
        />
        <Image
        src="/arrow-down-gray.svg"
        alt="Arrow down icon"
        width={12}
        height={12}
        />
    </button>
    )
}

export default SettingsBtn;