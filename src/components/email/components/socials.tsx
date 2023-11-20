import {
    Row,
    Column,
    Link,
    Img,
} from '@react-email/components';
import * as React from 'react';

const baseUrl = process.env.VERCEL_URL
? `https://${process.env.VERCEL_URL}`
: '';

export const Socials = () => {
    return (
        <Row align="center">
            <Column align="right">
                <Link href="https://www.facebook.com/xandraswimwear" className="cursor-pointer">
                    <Img
                    src='https://files.constantcontact.com/5fbc320f401/28788e4c-1512-476b-9df4-ace66112109f.png'
                    width={90}
                    height={60}
                    alt="Xandra Swimwear's Facebook"
                    />
                </Link>
            </Column>
            <Column align="left">
                <Link href="https://www.instagram.com/xandraswimwear/" className="cursor-pointer">
                    <Img
                    src='https://files.constantcontact.com/5fbc320f401/330c1925-0077-4333-9001-91b12a4fd8ea.png'
                    width={90}
                    height={60}
                    alt="Xandra Swimwear's Instagram"
                    />
                </Link>
            </Column>
        </Row>
    );
};
    

export default Socials;