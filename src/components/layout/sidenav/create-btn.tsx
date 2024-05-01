/** @format */

"use client";
import { useEffect, useState } from "react";
import Image from "next/image";

//shadcn
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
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
  TEventTypesSchema,
  EventTypesSchema,
} from "@/lib/validators/event-types";

import { useToast } from "@/components/ui/use-toast";
import { useShallow } from "zustand/react/shallow";
import useStore from "@store/useStore";
import { useRouter } from "next/navigation";

interface Props {
  isHovered: boolean;
}

interface CreateBtnLinkProps {
  image: string;
  title: string;
  description: string;
  disabled?: boolean;
  onClick?: () => void;
}

const CreateBtnLink: React.FC<CreateBtnLinkProps> = ({
  image,
  title,
  description,
  disabled,
}) => {
  return (
    <button
      className={`w-full p-4 flex items-start gap-2 ${
        disabled ? "cursor-not-allowed" : "hover:bg-primary-50"
      }`}
    >
      <Image
        src={image}
        alt={`${title} Icon`}
        width={20}
        height={20}
        priority={true}
        className={`${disabled ? "text-[#D0D5DD]" : "text-gray-calendar-900"}'`}
      />
      <div
        className={`${
          disabled ? "text-[#D0D5DD]" : "text-gray-calendar-900"
        } flex flex-col items-start gap-1`}
      >
        <span className="font-extrabold text-xs">{title}</span>
        <p className="font-semibold text-[11px] text-start">{description}</p>
      </div>
    </button>
  );
};

const CreateBtn: React.FC<Props> = ({ isHovered }) => {
  const { user } = useStore(useShallow((state) => state));
  const router = useRouter();
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [generalSuccess, setGeneralSuccess] = useState<string | null>(null);
  const [open, setOpen] = useState<boolean>(false);
  const form = useForm<TEventTypesSchema>({
    resolver: zodResolver(EventTypesSchema),
    defaultValues: {
      title: "",
      slug: "",
      color: "#7A5AF8",
      locations: [
        {
          type: "CONFERENCING",
          details: {
            name: "Google Meet",
            src: "/google-meet.svg",
          },
        },
      ],
      duration: 30,
      timeZone: "Asia/Manila",
      availabilityId: 0,
      periodStartDate: "2024-03-18T07:00:00.000Z",
      periodEndDate: "2024-12-31T23:59:59.999Z",
      userId: 0,
    },
  });

  useEffect(() => {
    form.setValue("availabilityId", user?.availability?.[0]?.id ?? 0);
    form.setValue("userId", user?.id ?? 0);
  }, [user]);

  const onSubmit = async (values: TEventTypesSchema) => {
    const res = await fetch("/api/event-types", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...values,
        slug: values.title.split(" ").join("-"),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setGeneralError("Internal Server Error.");
    } else {
      router.push(`/hub/event-types/${data.id}`);
      setGeneralSuccess("Event Type Created Successfully.");
    }
  };

  return (
    <>
      <button
        onClick={() => {
          router.push(`/hub/event-types/new`);
        }}
        className="mt-[29px] w-full h-[34px] flex items-center justify-center bg-primary rounded-full gap-1.5 hover:opacity-90 transition-opacity"
      >
        <Image
          src="/add.svg"
          alt="Calendar Icon"
          width={16}
          height={16}
          priority={true}
        />
        <span
          className={`truncate font-medium text-sm text-white sm:opacity-100 ${
            isHovered
              ? "delay-200 opacity-100 md:block"
              : "md:opacity-0 md:hidden"
          } lg:block lg:opacity-100 transition-opacity duration-300 ease-in-out`}
        >
          Create
        </span>
      </button>
      {/*  <Popover open={open} onOpenChange={setOpen}>
         <PopoverTrigger className="mt-[29px] w-full h-[34px] flex items-center justify-center bg-primary rounded-full gap-1.5 hover:opacity-90 transition-opacity">
             <Image
             src="/add.svg"
             alt="Calendar Icon"
             width={16}
             height={16}
             priority={true}
             />
             <span className={`truncate font-medium text-sm text-white sm:opacity-100 ${isHovered ? 'delay-200 opacity-100 md:block' : 'md:opacity-0 md:hidden'} lg:block lg:opacity-100 transition-opacity duration-300 ease-in-out`}>Create</span>
         </PopoverTrigger>
         <PopoverContent className="w-[100vw] sm:w-[311px] sm:h-[256px] p-0 overflow-clip sm:ml-2" onOpenAutoFocus={(e) => e.preventDefault()}>
             <CreateBtnLink
             image="/document-text.svg"
             title="Event type"
             description="Create a new template for your regularly scheduled events."
             />
             <CreateBtnLink
             image="/clock-disabled.svg"
             title="One-off meeting"
             description="Invite someone to pick a time to meet with you."
             disabled
             />
             <CreateBtnLink
             image="/note-add-disabled.svg"
             title="Meeting poll"
             description="Schedule a group meeting after offering times for a vote."
             disabled
             />
             <div className="mx-4 py-4">
                 <Button onClick={() => setOpen(false)} className="sm:hidden w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Close</Button>
             </div>
         </PopoverContent>
     </Popover> */}
      <div className="hidden">
        <Dialog>
          <DialogTrigger className="mt-[29px] w-full h-[34px] flex items-center justify-center bg-primary rounded-full gap-1.5 hover:opacity-90 transition-opacity">
            <Image
              src="/add.svg"
              alt="Calendar Icon"
              width={16}
              height={16}
              priority={true}
            />
            <span
              className={`truncate font-medium text-sm text-white sm:opacity-100 ${
                isHovered
                  ? "delay-200 opacity-100 md:block"
                  : "md:opacity-0 md:hidden"
              } lg:block lg:opacity-100 transition-opacity duration-300 ease-in-out`}
            >
              Create
            </span>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Event Type</DialogTitle>
              <DialogDescription>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="mt-2 grid grid-cols-2 gap-3"
                  >
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Title
                          </FormLabel>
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
                    {/* <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-sm">
                        Slug
                      </FormLabel>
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
                /> */}
                    <FormField
                      control={form.control}
                      name="color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Color
                          </FormLabel>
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
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Duration
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              onChange={(e) =>
                                form.setValue(
                                  "duration",
                                  Number(e.target.value),
                                )
                              }
                              disabled={form.formState.isSubmitting}
                              className="h-[44px] rounded-md border transition duration-200 ease-in-out focus:border-primary border-calendar-gray-400 focus-visible:ring-transparent"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="timeZone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Time Zone
                          </FormLabel>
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
                    {/* <FormField
                  control={form.control}
                  name="availabilityId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-sm">
                        Availability ID
                      </FormLabel>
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
                /> */}
                    <FormField
                      control={form.control}
                      name="periodStartDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Period Start Date
                          </FormLabel>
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
                    <FormField
                      control={form.control}
                      name="periodEndDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-semibold text-sm">
                            Period End Date
                          </FormLabel>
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
                    {/* <FormField
                  control={form.control}
                  name="userId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-sm">
                        User ID
                      </FormLabel>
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
                /> */}
                    <Button
                      disabled={form.formState.isSubmitting}
                      type="submit"
                      className="w-full h-[48px] rounded-3xl my-5"
                    >
                      Create Event Type
                    </Button>
                    {generalError && (
                      <p className="text-center text-red-500 text-base">
                        {generalError}
                      </p>
                    )}
                    {generalSuccess && (
                      <p className="text-center text-green-500 text-base">
                        {generalSuccess}
                      </p>
                    )}
                  </form>
                </Form>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default CreateBtn;
