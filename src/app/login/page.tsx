/** @format */

"use client";
import { type NextPage } from "next";
import Link from "next/link";

// components
import LanguageSelect from "@/components/language-select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// hooks
import { useCheckUser } from "@/hooks/useCheckUser";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// react-hook-form
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

// validators and types
import { InitialLoginSchema, TInitialLoginSchema } from "@/lib/validators/auth";

const Login: NextPage = () => {
  const { checkUser } = useCheckUser();

  const form = useForm<TInitialLoginSchema>({
    resolver: zodResolver(InitialLoginSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: TInitialLoginSchema) => {
    return await checkUser(values.email);
  };

  return (
    <div className="w-full flex flex-col items-center px-6">
      <div className="mt-20 w-full max-w-[466px] flex items-center justify-center rounded-xl border border-gray-200 bg-white shadow-md">
        <Form {...form}>
          <form
            className="w-full max-w-[90%] my-8"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold text-sm">Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={form.formState.isSubmitting}
                      className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              disabled={form.formState.isSubmitting}
              type="submit"
              className="w-full h-[48px] rounded-3xl my-5 "
            >
              Log In
            </Button>
            <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
              <p className="text-gray-600">Don&apos;t have an account?</p>
              <Link
                href="/signup"
                className="text-primary hover:text-primary-200"
              >
                Sign Up
              </Link>
            </div>
          </form>
        </Form>
      </div>

      <LanguageSelect />
    </div>
  );
};

export default Login;
