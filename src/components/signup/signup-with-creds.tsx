"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";

// shadcn
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
  } from "@/components/ui/form"

// react-hook-form
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

// validators and types
import { SignupSchema, TSignupSchema } from "@/lib/validators"

// utils
import { passwordStrength } from "@/lib/utils/signup-utils";

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;

interface Props {
    email: string;
}

const SignupWithCreds: React.FC<Props> = ( { email } ) => {
    const [generalError, setGeneralError] = useState<string | null>(null);

    const form = useForm<TSignupSchema>({
        resolver: zodResolver(SignupSchema),
        defaultValues: {
            email: email,
            name: "",
            password: ""
        }
    })

    const password = form.watch("password")

    const onSubmit = async (values: TSignupSchema) => {
        try {
            const res = await fetch(USER_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(values)
              });
            const data = await res.json();
    
            if(!res.ok) {
                if(data.errors) {
                    const errors = data.errors;
                    if (errors.email) {
                        form.setError("email", { 
                            type: 'server',
                            message: errors.email
                         })
                    } else if (errors.name) {
                        form.setError("name", { 
                            type: 'server',
                            message: errors.name
                         })
                    } else if (errors.password) {
                        form.setError("password", { 
                            type: 'server',
                            message: errors.password
                         })
                    } else if (errors.general) {
                        setGeneralError(errors.general);
                    }
                } else {
                    setGeneralError("An unexpected error occurred.");
                }
                return;
            }
    
            if(res.ok) {
                const { email } = data;
                try {
                    const res = await signIn("credentials", {
                        email: email,
                        password: values.password,
                        callbackUrl: process.env.NEXTAUTH_URL
                    });
                    if(!res?.ok) {
                        if (res?.error) {
                            setGeneralError(res.error);
                        }
                    }
                } catch (error) {
                    console.log(error)
                    setGeneralError("Unable to connect to sign-in.");
                }
            }
        } catch (error) {
            setGeneralError("Unable to connect. Please check your internet connection and try again.");
        }
        
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-[90%] my-8 flex flex-col gap-5">
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem className="grid w-full items-center gap-1.5">
                            <FormLabel className="font-semibold text-sm">Enter your email to get started.</FormLabel>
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
                    name="name"
                    render={({ field }) => (
                        <FormItem className="grid w-full items-center gap-1.5">
                            <FormLabel className="font-semibold text-sm">Enter your full name.</FormLabel>
                            <FormControl>
                                <Input 
                                {...field}
                                disabled={form.formState.isSubmitting}
                                className="h-[44px] rounded-md border border-solid transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"/>
                            </FormControl>
                            <FormMessage/>
                        </FormItem>)}
                />
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem className="grid w-full items-center gap-1.5">
                            <FormLabel className="font-semibold text-sm">Choose a password with at least 8 characters.</FormLabel>
                            <FormControl>
                                <Input 
                                {...field}
                                type="password"
                                disabled={form.formState.isSubmitting}
                                className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"/>
                            </FormControl>
                            <FormMessage/>
                        </FormItem>)}
                />
                <Progress value={passwordStrength(password)} className={`h-1.5`}/>
                {generalError && <p className="text-center text-red-500 text-base">{generalError}</p>}
                <div className="flex justify-end">
                    <Button type="submit" className="rounded-3xl" disabled={form.formState.isSubmitting}>Continue</Button>
                </div>
            </form>
        </Form>
    )
}

export default SignupWithCreds;