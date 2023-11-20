import {
    Column,
    Link,
    Row,
    Section,
} from '@react-email/components';
import * as React from 'react';

export const Menu = () => {
    return (
        <Section className="mb-4 text-xs sm:text-base">
            <Row>
                <Column align="center">
                    <Link href="https://www.xandraswimwear.com/collections/gifts-under-50" className="cursor-pointer text-[#B55098]">New Styles</Link>
                </Column>
                <Column align="center">
                    <Link href="https://www.xandraswimwear.com/collections/bikinis" className="cursor-pointer text-[#B55098]">Bikinis</Link>
                </Column>
                <Column align="center">
                    <Link href="https://www.xandraswimwear.com/collections/one-pieces" className="cursor-pointer text-[#B55098]">One Pieces</Link>
                </Column>
                <Column align="center">
                    <Link href="https://www.xandraswimwear.com/collections/clothing-and-cover-ups" className="cursor-pointer text-[#B55098]">Resort Wear</Link>
                </Column>
            </Row>
    </Section>
    );
};

export default Menu;