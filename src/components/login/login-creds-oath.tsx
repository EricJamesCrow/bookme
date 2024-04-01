/** @format */

import Link from "next/link";

// components
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  GoogleOAuthButton,
  MicrosoftOAuthButton,
} from "@/components/oauth-buttons";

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
import { AppLoginSchema, TAppLoginSchema } from "@/lib/validators/auth";

// hooks
import { useCheckUser } from "@/hooks/useCheckUser";

interface Props {
  email: string;
  error: string;
}

const LoginCredsOrOAuth: React.FC<Props> = ({ email, error }) => {
  const { checkUser } = useCheckUser();

  const form = useForm<TAppLoginSchema>({
    resolver: zodResolver(AppLoginSchema),
    defaultValues: {
      email: email,
    },
  });

  const onSubmit = async (values: TAppLoginSchema) => {
    return await checkUser(values.email);
  };

  return (
    <div className="w-full max-w-[90%] my-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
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
                <FormMessage>{error}</FormMessage>
              </FormItem>
            )}
          />
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="w-full h-[48px] rounded-3xl my-5"
          >
            Continue
          </Button>
        </form>
      </Form>

      <div className="flex items-center my-3">
        <hr className="flex-grow border-b border-gray-200"></hr>
        <span className="mx-3 text-sm text-gray-900">OR</span>
        <hr className="flex-grow border-b border-gray-200"></hr>
      </div>

      <div className="flex flex-col gap-4 mt-8">
        <GoogleOAuthButton>Log in with Google</GoogleOAuthButton>
        <MicrosoftOAuthButton>Log in with Microsoft</MicrosoftOAuthButton>
      </div>

      <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
        <p className="text-gray-600">Don&apos;t have an account?</p>
        <Link
          href="/app/signup"
          className="text-primary hover:text-primary-200"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
};

export default LoginCredsOrOAuth;
