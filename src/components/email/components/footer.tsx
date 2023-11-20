import {
    Section,
    Row,
    Column,
    Button,
} from '@react-email/components';
import Socials from './socials';
import * as React from 'react';

export const Footer = () => {
    return (     
        <>               
            {/* Mobile */}
            <Section className="mb-4 sm:hidden">
                <Section className="text-center mb-4">
                    <Button href="https://www.xandraswimwear.com/collections/gifts-under-50" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                        Shop New Arrivals
                    </Button>
                </Section>
                <Section className="text-center mb-4">
                    <Button href="https://www.xandraswimwear.com/collections/on-sale" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                        Shop SALE
                    </Button>
                </Section>
                <Section className="text-center mb-4" >
                    <Button href="https://www.xandraswimwear.com/collections/mens" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                        Shop Mens
                    </Button>
                </Section>
                <Section className="text-center mb-4">
                    <Button href="https://www.xandraswimwear.com/collections/kids-swimwear-and-accessories" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                        Shop Kids
                    </Button>
                </Section>
                <Socials/>
            </Section>

            {/* Desktop */}
            <Section className="hidden sm:table mb-4">
                <Row className="mb-8">
                    <Column className="mb-4" align="center"> 
                        <Button href="https://www.xandraswimwear.com/collections/gifts-under-50" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                            Shop New Arrivals
                        </Button>
                    </Column>
                    <Column className="mb-4" align="center">
                        <Button href="https://www.xandraswimwear.com/collections/on-sale" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                            Shop SALE
                        </Button>
                    </Column>
                </Row>
                <Row className="mb-4">
                    <Column className="mb-4" align="center">
                        <Button href="https://www.xandraswimwear.com/collections/mens" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                            Shop Mens
                        </Button>
                    </Column>
                    <Column className="mb-4" align="center">
                        <Button href="https://www.xandraswimwear.com/collections/kids-swimwear-and-accessories" className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 w-40">
                            Shop Kids
                        </Button>
                    </Column>
                </Row>
                    <Socials/>
            </Section>
        </> 
    );
};

export default Footer;