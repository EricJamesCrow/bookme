import React from 'react';
import Image from 'next/image';

const Signup: React.FC = () => {
  return (
    <div className="w-full">
      <Image 
        src="/calendly-clone-logo.svg"
        alt="Calendly Clone Logo"
        width={150}
        height={150}
        className='mx-auto mt-8'
      />
    </div>
  );
};

export default Signup;
