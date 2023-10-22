import Image from "next/image";

const LanguageSelect = () => {
    return (
        <button className="flex justify-center items-center gap-2 cursor-pointer my-8 hover:text-blue-400">
        <div className="text-primary text-xs font-medium">English</div>
        <Image
          src="/arrow-down.svg"
          alt="United States Flag"
          width={8}
          height={8}
          />
      </button>
    )
}

export default LanguageSelect;