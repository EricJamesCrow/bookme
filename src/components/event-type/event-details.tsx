import { useState } from "react";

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
import { EventDetailsSchema, TEventDetailsSchema } from "@/lib/validators/event-type";

const EventDetails: React.FC = () => {
    const [guestEmails, setGuestEmails] = useState<boolean>(false);

    const form = useForm<TEventDetailsSchema>({
        resolver: zodResolver(EventDetailsSchema),
        defaultValues: {
            name: '',
            email: '',
            message: '',
            guestEmails: []
        }
    })

    const onSubmit = async (values: TEventDetailsSchema) => {
        console.log(values);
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
                        {!guestEmails && <Button onClick={handleClick} className="sm:w-28 h-9 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Add Guests</Button>}
                        {guestEmails && 
                            <FormField
                            control={form.control}
                            name="guestEmails"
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
                        <Button disabled={form.formState.isSubmitting} type="submit" className="sm:max-w-[136px] h-[44px] rounded-3xl">Schedule Event</Button>
                    </form>
                </Form>
                <div className="mt-8 my-4">
                    <footer className="block lg:hidden">
                        <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                    </footer>
                </div>
            </section>
        </div>
    );
};

export default EventDetails;