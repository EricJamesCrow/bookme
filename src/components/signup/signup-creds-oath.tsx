/** @format */

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

// components
import {
  GoogleOAuthButton,
  MicrosoftOAuthButton,
} from "@/components/oauth-buttons";

// shadcn
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
import {
  InitialSignupSchema,
  TInitialSignupSchema,
} from "@/lib/validators/auth";

const SignupCredsOAuth: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const basePath = pathname.substring(0, pathname.lastIndexOf("/") + 1);
  const newPath = basePath + "login";

  const form = useForm<TInitialSignupSchema>({
    resolver: zodResolver(InitialSignupSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: TInitialSignupSchema) => {
    return router.push(
      `${process.env.NEXTAUTH_URL}/signup?email=${values.email}`,
    );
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
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            disabled={form.formState.isSubmitting}
            type="submit"
            className="w-full h-[48px] rounded-3xl my-5"
          >
            Get Started
          </Button>
        </form>
      </Form>

      <div className="flex items-center my-3">
        <hr className="flex-grow border-b border-gray-200"></hr>
        <span className="mx-3 text-sm text-gray-900">OR</span>
        <hr className="flex-grow border-b border-gray-200"></hr>
      </div>

      <div className="flex flex-col gap-4 mt-8">
        <GoogleOAuthButton>Sign up with Google</GoogleOAuthButton>
        <MicrosoftOAuthButton>Sign up with Microsoft</MicrosoftOAuthButton>
      </div>

      <div className="flex mt-10 mb-2 gap-1 font-normal text-xs">
        <p className="text-gray-600">Already have an account?</p>
        <Link href={newPath} className="text-primary hover:text-primary-200">
          Log in
        </Link>
      </div>
    </div>
  );
};

export default SignupCredsOAuth;
