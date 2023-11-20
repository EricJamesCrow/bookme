import {
  Body,
  Button,
  Column,
  Container,
  Head,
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

interface ConfirmationEmailProps {
  preview?: string;
  attendee?: string;
  eventTypeTitle?: string;
  eventTypeCreator?: string;
  date?: string;
  time?: string;
  addToCalendar?: string;
  reschedule?: string;
  cancel?: string;
}

export const ConfirmationEmail = ({
  preview = "BookMe - Confirmation",
  attendee = "Eric Crow",
  eventTypeTitle = "30 Minute Meeting",
  eventTypeCreator = "John Doe",
  date = "Sunday, November 19, 2023",
  time = "03:00pm (Pacific Time - US & Canada)",
  addToCalendar = "https://book-me-omega.vercel.app/",
  reschedule = "https://book-me-omega.vercel.app/",
  cancel = "https://book-me-omega.vercel.app/",
}: ConfirmationEmailProps) => {
  return (
  <Tailwind>
      <Html lang="en">
          <Head/>
          <Preview>{preview}</Preview>
              <Body 
              className="w-full bg-white text-black font-sans">
                  <Container className="w-full h-full px-8">
                      {/* Logo and Underline */}
                      <Section>
                          <Link href="https://book-me-omega.vercel.app/" className="cursor-pointer">
                              <Img
                                  className="w-24 mx-auto"
                                  src="https://book-me-git-basic-booking-functionality-crow-development.vercel.app/book-me-logo.png"
                                  alt="Book Me"
                              />
                          </Link>
                      </Section>

                      <Section>
                          <Text>Hi {attendee},</Text>
                          <Text>Your {eventTypeTitle} with {eventTypeCreator} at {time} on {date} is scheduled.</Text>
                          <Text className="font-bold">This event should automatically show up on your calendar. If needed you can still add it manually.</Text>
                      </Section>

                      <Section className="text-center my-2">
                          <Button 
                          pX={20}
                          pY={12}
                          href={addToCalendar}
                          className="bg-[#7A4AEC] rounded-md text-white no-underline text-center font-bold">
                          Add to Calendar
                          </Button>
                      </Section>


                      <Section className="sm:hidden mt-8">
                          <Text className="font-bold mb-8 text-center">Make changes to this event:</Text>
                          <Section align="center" className="text-center">
                              <Button 
                              pX={20}
                              pY={12}
                              href={reschedule} 
                              className="mx-6 w-full max-w-[165px] mb-4"
                              style={global.button}>
                              Reschedule
                              </Button>
                              <Button 
                              pX={20}
                              pY={12}
                              href={cancel}
                              className="mx-6 w-full max-w-[165px]"
                              style={global.button}>
                              Cancel
                              </Button>
                          </Section>
                      </Section>

                      <Section className="hidden sm:table text-center mt-4">
                          <Text className="font-bold mb-8">Make changes to this event:</Text>
                          <Row align="center" className="max-w-[450px]">
                              <Column align="left">
                                  <Button 
                                  pX={20}
                                  pY={12}
                                  href="https://book-me-omega.vercel.app/" 
                                  className="w-full max-w-[165px]"
                                  style={global.button}>
                                  Reschedule
                                  </Button>
                              </Column>
                              <Column align="right">
                                  <Button 
                                  pX={20}
                                  pY={12}
                                  href="https://book-me-omega.vercel.app/" 
                                  className="w-full max-w-[165px]"
                                  style={global.button}>
                                  Cancel
                                  </Button>
                              </Column>
                          </Row>
                      </Section>

                      <Hr className="border-[#EBE9FE] my-10"/>

                      <Section className="text-center text-sm">
                          <Link className="underline" href="https://book-me-omega.vercel.app/signup">Sign up for your own BookMe page</Link>
                      </Section>
                      
                  </Container>
              </Body>
      </Html>
  </Tailwind>
  );
};

const global = {
  button: {
      border: '1px solid #EBE9FE',
      borderRadius: '5px',
      fontSize: '14px',
      textDecoration: 'none',
      display: 'block',
      textAlign: 'center',
      fontWeight: 400,
      color: '#7A5AF8'
  } as React.CSSProperties,
}

export default ConfirmationEmail;