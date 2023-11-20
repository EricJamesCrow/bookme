import {
    Body,
    Button,
    Column,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Link,
    Preview,
    Row,
    Section,
    Tailwind,
    Text,
  } from '@react-email/components';
import * as React from 'react';

interface XandraSwimwearEmailProps {
preHeader?: string;
hero?: string;
heroImg?: string;
heroLink?: string;
eventImg?: string;
eventLink?: string;
firstProductImg?: string;
secondProductImg?: string;
thirdProductImg?: string;
fourthProductImg?: string;
firstProductLink?: string;
secondProductLink?: string;
thirdProductLink?: string;
fourthProductLink?: string;
}

const baseUrl = process.env.VERCEL_URL
? `https://${process.env.VERCEL_URL}`
: '';

// components
import Menu from './components/menu';
import Footer from './components/footer';

export const XandraSwimwearEmail = ({
    preHeader = 'Dive into Xandra\'s latest swimwear & explore Capitola\'s Sip & Stroll event!',
    hero = 'Sea Level',
    heroImg = 'https://files.constantcontact.com/5fbc320f401/326b83eb-0e06-4ca5-843e-a387ddd8137c.png',
    heroLink = 'https://www.xandraswimwear.com/collections/sea-level',
    eventImg = 'https://files.constantcontact.com/5fbc320f401/8e713b0f-9b52-423a-bc31-72b846972f89.jpg',
    firstProductImg = 'https://files.constantcontact.com/5fbc320f401/ac349f7f-b763-4174-ac32-ed401539d478.png',
    secondProductImg = 'https://files.constantcontact.com/5fbc320f401/23258752-7fa6-41f1-bb77-d125591039b4.png',
    thirdProductImg = 'https://files.constantcontact.com/5fbc320f401/c5cb2a31-107b-417d-88ff-e943d8d62f02.png',
    fourthProductImg = 'https://files.constantcontact.com/5fbc320f401/93fbf154-25bc-4d1a-a280-fe768f0a95a4.png',
    eventLink = 'https://www.eventbrite.com/e/capitola-village-sip-stroll-tickets-714336328187',
    firstProductLink = 'https://www.xandraswimwear.com/products/keyhole-halter-one-piece-khaki',
    secondProductLink = 'https://www.xandraswimwear.com/products/escape-short-sleeved-multifit-one-piece-black',
    thirdProductLink = 'https://www.xandraswimwear.com/products/c-d-cup-with-underwire-bra-khaki',
    fourthProductLink = 'https://www.xandraswimwear.com/products/roll-band-pant-khaki'
  }: XandraSwimwearEmailProps) => {
    return (
    <Tailwind>
        <Html lang="en">
            <Head/>
            <Preview>{preHeader}</Preview>
                <Body className="w-full bg-white font-sans">
                    <Container className="w-full h-full border border-solid border-[#B55098]">
                        {/* Logo and Underline */}
                        <Section>
                            <Link href={'https://www.xandraswimwear.com/'} className="cursor-pointer">
                                <Img
                                src='https://files.constantcontact.com/5fbc320f401/8764588b-d88c-4f2f-b6a4-c4414325baa3.png'
                                width="232"
                                height="111.29"
                                alt="Xandra Swimwear Logo"
                                className="mx-auto"
                                />
                            </Link>
                            <Hr className="border-[#B55098] w-11/12 my-4"/>
                        </Section>

                        <Menu/>

                        {/* Hero Section */}
                        <Section className="text-center px-4">
                            <Link href={heroLink} className="cursor-pointer">
                                <Img
                                src={heroImg}
                                alt="Sea Level Banner"
                                className="mx-auto w-full my-4 max-w-[400px] max-h-[500px]"
                                />
                            </Link>
                            <Section className="text-center mt-8">
                                <Button href={heroLink} className="text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Shop New {hero} Arrivals
                                </Button>
                            </Section>
                        </Section>

                        <Hr className="border-[#B55098] w-11/12 my-8"/>

                        {/* Event Section */}
                        <Section className="mb-8 px-4">
                            <Link href={eventLink} className="cursor-pointer">
                                <Img
                                src={eventImg}
                                alt="Capitola Sip & Stroll"
                                className="mx-auto w-full max-w-[480px] max-h-[270px]"
                                />
                            </Link>
                            <Heading className="mt-4 text-center text-[#B55098] text-base sm:text-xl">Capitola Sip & Stroll November 11th, 2023 12-5pm</Heading>
                            <Text className="sm:px-11 text-[#B55098] sm:text-base">Discover Xandra's latest swimwear collections and enjoy a day out at Capitola's Sip & Stroll event! Indulge in local wines and beers as you explore charming boutiques in the picturesque Capitola by the Sea.</Text>
                            <Text className="sm:px-11 text-[#B55098]">
                                <strong className="sm:text-base text-[#B55098]">Event Highlights:</strong>
                                <ul className="sm:px-20 sm:text-base">
                                    <li className="text-[#B55098]">Sip from a selection of 30+ wineries while shopping</li>
                                    <li className="text-[#B55098]">A memorable day of fashion, flavor, and fun in Capitola Village</li>
                                    <li className="text-[#B55098]">Embrace the coastal charm as you pair Xandra swimwear with Capitola's scenic beauty</li>
                                </ul>
                            </Text>
                            <Section className="text-center mt-8">
                                <Button href={eventLink} className="text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Get Your Sip & Stroll Tickets Here
                                </Button>
                            </Section>
                        </Section>

                        <Hr className="border-[#B55098] w-11/12 my-8"/>

                        {/* Products Showcase Desktop*/}
                        <Section className="mb-4 hidden sm:table">
                            <Row>
                                <Column align="center">
                                    <Link href={firstProductLink} className="cursor-pointer">
                                        <Img
                                        src={firstProductImg}
                                        width={240}
                                        height={360}
                                        className="mb-4 mx-8"
                                        />
                                    </Link>
                                    <Button href={firstProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Shop This One Piece
                                    </Button>
                                </Column>
                                <Column align="center">
                                    <Link href={secondProductLink} className="cursor-pointer">
                                        <Img
                                        src={secondProductImg}
                                        width={240}
                                        height={360}
                                        className="mb-4 mx-8"
                                        />
                                    </Link>
                                    <Button href={secondProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Shop This One Piece
                                    </Button>
                                </Column>
                            </Row>
                            <Row className="mt-8">
                                <Column align="center">
                                    <Link href={thirdProductLink} className="cursor-pointer">
                                        <Img
                                        src={thirdProductImg}
                                        width={240}
                                        height={360}
                                        className="mb-4 mx-8"
                                        />
                                    </Link>
                                    <Button href={thirdProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Shop This Bra
                                    </Button>
                                </Column>
                                <Column align="center">
                                    <Link href={fourthProductLink} className="cursor-pointer">
                                        <Img
                                        src={fourthProductImg}
                                        width={240}
                                        height={360}
                                        className="mb-4 mx-8"
                                        />
                                    </Link>
                                    <Button href={fourthProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Shop These Bottoms
                                    </Button>
                                </Column>
                            </Row>
                        </Section>

                        {/* Products Showcase Mobile */}
                        <Section className="text-center sm:hidden">
                            <Section className="text-center mb-4">
                                    <Link href={firstProductLink} className="cursor-pointer">
                                        <Img
                                        src={firstProductImg}
                                        width={240}
                                        height={360}
                                        className="mb-4 mx-auto"
                                        />
                                    </Link>
                                    <Button href={firstProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                    Shop This One Piece
                                    </Button>
                            </Section>
                            <Section className="text-center mb-4">
                                <Link href={secondProductLink} className="cursor-pointer">
                                    <Img
                                    src={secondProductImg}
                                    width={240}
                                    height={360}
                                    className="mb-4 mx-auto"
                                    />
                                </Link>
                                <Button href={secondProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                Shop This One Piece
                                </Button>
                            </Section>
                            <Section className="text-center mb-4">
                                <Link href={thirdProductLink} className="cursor-pointer">
                                    <Img
                                    src={thirdProductImg}
                                    width={240}
                                    height={360}
                                    className="mb-4 mx-auto"
                                    />
                                </Link>
                                <Button href={thirdProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                Shop This Bra
                                </Button>
                            </Section>
                            <Section className="text-center">
                                <Link href={fourthProductLink} className="cursor-pointer">
                                    <Img
                                    src={fourthProductImg}
                                    width={240}
                                    height={360}
                                    className="mb-4 mx-auto"
                                    />
                                </Link>
                                <Button href={fourthProductLink} className="text-sm sm:text-base rounded-xl bg-[#B55098] text-white text-center py-2 px-8">
                                Shop These Bottoms
                                </Button>
                            </Section>
                        </Section>

                        <Hr className="border-[#B55098] w-11/12 my-8"/>

                        <Footer/>
                        
                    </Container>
                </Body>
        </Html>
    </Tailwind>
    );
};

export default XandraSwimwearEmail;