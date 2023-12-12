import { useState } from "react";
import { usePathname, useRouter } from 'next/navigation'

// store
import useCalendarStore from "@store/useCalendarStore";
import { useShallow } from 'zustand/react/shallow'

// shadcn
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"

// tag input
import CustomTagInput from "@/components/custom-tag-input";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
    FormDescription
  } from "@/components/ui/form"
  
// react-hook-form
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

// validators and types
import { Attendee, BookingFormSchema, BookingForm } from "@/lib/validators/booking";

import { setHours, setMinutes, addMinutes } from 'date-fns';
import { zonedTimeToUtc } from 'date-fns-tz';

const BOOKINGS_URL = `${process.env.NEXTAUTH_URL}/api/bookings`;

export const convertToDateTime = (
    date: Date | undefined, 
    timeStr: string | null, 
    duration: number,
    timeZone: string
): { startTime: Date | null, endTime: Date | null } => {
    if (!date || !timeStr) return { startTime: null, endTime: null };

    let hourNumber, minuteNumber;

    // Check if the time is in 12-hour or 24-hour format
    if (timeStr.includes('AM') || timeStr.includes('PM')) {
        const [hours, minutesPart] = timeStr.split(':');
        const [minutes, period] = minutesPart.split(' ');
        hourNumber = parseInt(hours, 10);
        minuteNumber = parseInt(minutes, 10);

        // Convert to 24-hour format
        if (period.toLowerCase() === 'pm' && hourNumber < 12) hourNumber += 12;
        if (period.toLowerCase() === 'am' && hourNumber === 12) hourNumber = 0;
    } else {
        const [hours, minutes] = timeStr.split(':');
        hourNumber = parseInt(hours, 10);
        minuteNumber = parseInt(minutes, 10);
    }

    // Set the time in the specified time zone
    let startTimeInTimeZone = new Date(date);
    startTimeInTimeZone = setHours(startTimeInTimeZone, hourNumber);
    startTimeInTimeZone = setMinutes(startTimeInTimeZone, minuteNumber);

    // Convert the time to UTC
    const startTimeUTC = zonedTimeToUtc(startTimeInTimeZone, timeZone);
    let endTimeUTC = addMinutes(startTimeUTC, duration);

    return { startTime: startTimeUTC, endTime: endTimeUTC };
};


const FinalizeAppointment: React.FC = () => {
    const pathname = usePathname();
    const router = useRouter();
    const [guestEmails, setGuestEmails] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { event, timeZone, day, selectedTime } = useCalendarStore(useShallow((state) => ({
        event: state.event,
        timeZone: state.timeZone,
        day: state.day,
        selectedTime: state.selectedTime,
    })));


    const form = useForm<BookingForm>({
        resolver: zodResolver(BookingFormSchema),
        defaultValues: {
            name: '',
            email: '',
            message: '',
            attendees: []
        }
    })

    if (!event) return null;
    const disableGuestEmails = event.disableGuests;

    const { startTime, endTime } = convertToDateTime(day, selectedTime, event.duration as number, timeZone);
    // TODO: Make it so changing the timezone updates the date variable to have its timezone changed as well.
    const onSubmit = async (values: BookingForm) => {
        let attendeeObjects: Attendee[] = [];

        if (values.attendees) {
            attendeeObjects = values.attendees.map(email => ({ name: email.split('@')[0], email }));
        }
        // Prepare the payload for the backend
        const payload = {
            attendees: [
                { name: values.name, email: values.email },
                ...attendeeObjects
            ],
            eventTypeId: event.id,
            timeZone: timeZone,
            startTime,
            endTime,
            message: values.message,
        };
        const res = await fetch(BOOKINGS_URL, {
            method: 'POST',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        })
        const data = await res.json();
        if (data.errors) {
            const { message } = data.errors;
            setError(message);
        } else {
            const { booking } = data;
            router.push(`${pathname}/booking/${booking.uuid}`);
        }
    }

    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        setGuestEmails(!guestEmails);
    }

    return (
        <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center lg:items-start`}>
            <section className="max-w-[413px] w-full px-4 sm:px-0 sm:ml-4 flex flex-col md:items-start">
                <header>
                    <h2 className="font-bold text-gray-800 text-lg mt-3">Enter Details</h2>
                </header>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} autoComplete="off" className="flex flex-col w-full mt-4 lg:mt-8 gap-6">
                        <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="font-semibold text-sm">Name *</FormLabel>
                                <FormControl>
                                    <Input 
                                    {...field}
                                    disabled={form.formState.isSubmitting}
                                    className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"/>
                                </FormControl>
                                <FormMessage/>
                            </FormItem>)}
                        />
                        <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="font-semibold text-sm">Email *</FormLabel>
                                <FormControl>
                                    <Input 
                                    {...field}
                                    disabled={form.formState.isSubmitting}
                                    className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"/>
                                </FormControl>
                                <FormMessage/>
                            </FormItem>)}
                        />
                        {!disableGuestEmails && !guestEmails && <Button onClick={handleClick} className="sm:w-28 h-9 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Add Guests</Button>}
                        {guestEmails && 
                            <FormField
                            control={form.control}
                            name="attendees"
                            render={({ field: { onChange, value } }) => (
                                <FormItem className="grid w-full">
                                    <FormLabel className="font-semibold">Guest Emails</FormLabel>
                                    <FormControl>
                                        <CustomTagInput 
                                        disabled={form.formState.isSubmitting}
                                        selected={value || []} 
                                        setSelected={(values) => {
                                            onChange(values); 
                                        }}
                                        />
                                    </FormControl>
                                    <FormDescription className="text-xs text-gray-calendar-700">
                                        Notify up to 10 additional guests of the scheduled event.
                                    </FormDescription>
                                    <FormMessage/>
                                </FormItem>)}
                            />}
                        <div className="grid w-full font-sm font-medium">
                            <FormField
                            control={form.control}
                            name="message"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Please share anything that will help prepare for our meeting.</FormLabel>
                                    <FormControl>
                                        <Textarea 
                                        {...field}
                                        disabled={form.formState.isSubmitting}
                                        className="h-28 focus-visible:ring-transparent transition duration-200 ease-in-out focus:border focus:border-primary"/>
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>)}
                            />
                        </div>
                        <FormMessage>{error}</FormMessage>
                        <Button disabled={form.formState.isSubmitting} type="submit" className="sm:max-w-[136px] h-[44px] rounded-3xl">Schedule Event</Button>
                    </form>
                </Form>
                <div className="mt-8 my-4">
                    <footer className="block lg:hidden">
                        <button className='text-primary font-medium text-xs hover:underline'>Cookie Settings</button>
                    </footer>
                </div>
            </section>
        </div>
    );
};

export default FinalizeAppointment;