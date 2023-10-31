import Link from 'next/link'
import Image from 'next/image'

const Header: React.FC = () => {
    return (
        <h1>
            <Link href="/">
                <Image 
                    src="/book-me-logo.svg"
                    alt="Book Me Logo"
                    width={82}
                    height={30}
                    priority={true}
                    className='mx-auto mt-8'
                />
            </Link>
      </h1>
    )
}

export default Header;