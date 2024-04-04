/** @format */

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

// shadcn
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  LoginPasswordSchema,
  TLoginPasswordSchema,
} from "@/lib/validators/auth";

interface Props {
  email: string;
}

const LoginWithPassword: React.FC<Props> = ({ email }) => {
  const router = useRouter();

  const form = useForm<TLoginPasswordSchema>({
    resolver: zodResolver(LoginPasswordSchema),
    defaultValues: {
      password: "",
    },
  });

  const onSubmit = async (values: TLoginPasswordSchema) => {
    const res = await signIn("credentials", {
      email: email,
      password: values.password,
      redirect: false,
    });
    if (res?.error) {
      console.log(res.error);

      // Assuming the error response has a field indicating the error's source, e.g., 'password'
      if (res.error) {
        form.setError("password", {
          type: "manual",
          message: res.error,
        });
      }
      return;
    }

    return router.push("/hub/event-types");
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full flex flex-col m-8 mx-10 items-center"
      >
        <div className="grid w-full items-center gap-1.5">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-sm text-black">
                  Enter your password.
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="password"
                    disabled={form.formState.isSubmitting}
                    className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="w-full mt-4 flex justify-end">
          <Button
            type="submit"
            className="rounded-3xl"
            disabled={form.formState.isSubmitting}
          >
            Continue
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default LoginWithPassword;
