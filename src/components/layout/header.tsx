import Link from 'next/link'
import Image from 'next/image'

const Header: React.FC = () => {
    return (
        <h1>
            <Link href="/">
                <Image 
                    src="/calendly-clone-logo.svg"
                    alt="Calendly Clone Logo"
                    width={150}
                    height={150}
                    priority={true}
                    className='mx-auto mt-8'
                />
            </Link>
      </h1>
    )
}

export default Header;