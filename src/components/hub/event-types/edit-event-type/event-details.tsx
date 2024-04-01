/** @format */

import Image from "next/image";

// components
import { Combobox } from "./combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useStore from "@store/useStore";
import { useShallow } from "zustand/react/shallow";
import { SubmitHandler, useForm } from "react-hook-form";
import { TEventTypesSchema } from "@/lib/validators/event-types";
import FooterButton from "./FooterButton";
import { useActiveEventDetails } from "@/hooks/eventDetailsContext";
import { useEditEventDetails } from "@/lib/eventApiCalls";

const EventDetails = () => {
  const { event } = useStore(useShallow((state) => state));

  const { handleSubmit, getValues, watch, register, setValue } =
    useForm<TEventTypesSchema>({
      defaultValues: {
        title: event?.title,
        duration: event?.duration,
        locations: event?.locations,
        color: event?.color,
      },
    });

  const { loading, mutate: editEventDetails } = useEditEventDetails();
  const onSubmit: SubmitHandler<TEventTypesSchema> = async (dt) => {
    editEventDetails({ dt });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2">
            <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
              Event Name
            </h3>
            <Image
              src="/info-circle-gray-400.svg"
              alt="Info"
              width={16}
              height={16}
              priority={true}
            />
          </div>
          <Combobox
            inputProps={{
              ...register("title", {
                onChange: (e) => {
                  setValue("title", e.target.value);
                },
              }),
            }}
            color={watch("color")}
            onChangeColor={(e) => setValue("color", e)}
          />
        </div>
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2">
            <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
              Duration
            </h3>
            <Image
              src="/info-circle-gray-400.svg"
              alt="Info"
              width={16}
              height={16}
              priority={true}
            />
          </div>
          <Select // @ts-ignore
            onValueChange={(e: Number) => {
              setValue("duration", Number(e));
            }}
            // @ts-ignore
            defaultValue={getValues("duration")?.toString() ?? 0}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder="30 mins"
                className="font-medium text-gray-calendar-900"
              />
            </SelectTrigger>
            <SelectContent className="font-medium">
              {[15, 30, 45, 60].map((i, idx) => (
                <SelectItem key={idx} value={i.toString()}>
                  {i} mins
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2.5">
          <div className="flex gap-2">
            <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">
              Location
            </h3>
            <Image
              src="/info-circle-gray-400.svg"
              alt="Info"
              width={16}
              height={16}
              priority={true}
            />
          </div>
          <Select>
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder="Add a location"
                className="font-semibold placeholder-text-gray-500"
              ></SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="google-meet" className="px-2">
                <div className="flex gap-2 font-medium">
                  <Image
                    src="/google-meet.svg"
                    alt="Google Meet"
                    width={16}
                    height={16}
                    priority={true}
                  />
                  <span>Google Meet</span>
                </div>
              </SelectItem>
              <SelectItem value="zoom" className="px-2">
                <div className="flex gap-2 font-medium">
                  <Image
                    src="/zoom-video.svg"
                    alt="Zoom Video"
                    width={16}
                    height={16}
                    priority={true}
                  />
                  <span>Zoom</span>
                </div>
              </SelectItem>
              <SelectItem value="teams" className="px-2">
                <div className="flex gap-2 font-medium">
                  <Image
                    src="/microsoft-teams.svg"
                    alt="Microsoft Teams"
                    width={16}
                    height={16}
                    priority={true}
                  />
                  <span>Microsoft Teams</span>
                </div>
              </SelectItem>
              @
            </SelectContent>
          </Select>
        </div>
      </div>
      <FooterButton loading={loading} />
    </form>
  );
};

export default EventDetails;
