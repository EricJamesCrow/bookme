/** @format */

import { Checkbox } from "@/components/ui/checkbox";
import { TEventTypesSchema } from "@/lib/validators/event-types";
import useStore from "@store/useStore";
import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";
import FooterButton from "./FooterButton";
import { useEditEventDetails } from "@/lib/eventApiCalls";

const HostAndInvitees = () => {
  const { user, event } = useStore(useShallow((s) => s));
  const { handleSubmit, watch, setValue } = useForm<TEventTypesSchema>({
    defaultValues: {
      guests_allowed: event.guests_allowed,
    },
  });

  const { loading, mutate: editEventDetails } = useEditEventDetails();
  const onSubmit: SubmitHandler<TEventTypesSchema> = async (dt) => {
    editEventDetails({ dt });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <h3 className="text-gray-calendar-900 text-[15px] leading-5 font-extrabold">
        Host
      </h3>
      <div className="mt-2 flex items-center gap-3">
        <div className="w-9 h-9 bg-gray-calendar-300 rounded-[50%] flex-center font-bold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <p className="font-medium text-xs text-gray-calendar-500">
          {user?.name} (you)
        </p>
      </div>
      <h3 className="text-gray-calendar-900 mt-5 text-[15px] leading-5 font-extrabold">
        Invitees
      </h3>
      <div className="mt-2 flex items-center gap-2 cursor-pointer">
        <Checkbox
          onCheckedChange={() =>
            setValue("guests_allowed", !watch("guests_allowed"))
          }
          className="w-4 h-4 cursor-pointer"
          checked={watch("guests_allowed")}
        />
        <p
          onClick={() => setValue("guests_allowed", !watch("guests_allowed"))}
          className="font-medium text-xs text-gray-calendar-500"
        >
          Allow invitees to add guests
        </p>
      </div>
      <FooterButton loading={loading} />
    </form>
  );
};

export default HostAndInvitees;
