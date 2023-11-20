import { ConfirmationEmail } from '@/components/email/confirmation-email';
import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST() {
  try {
    const data = await resend.emails.send({
      from: 'bookme@crowdevelopment.io',
      to: 'EricCrow@pm.me',
      subject: 'Hello world',
      react: ConfirmationEmail({ attendee: 'Eric Crow'})
    });

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error });
  }
}