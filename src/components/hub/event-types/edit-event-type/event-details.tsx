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
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Props {
  showPreview: boolean;
  setShowPreview: React.Dispatch<React.SetStateAction<boolean>>;
  showEventDetails: boolean;
  setShowEventDetails: React.Dispatch<React.SetStateAction<boolean>>;
}

const EventDetails: React.FC<Props> = ({
  showPreview,
  setShowPreview,
  showEventDetails,
  setShowEventDetails,
}) => {
  return (
    <>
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
          <Combobox />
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
          <Select>
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder="30 min"
                className="font-medium text-gray-calendar-900"
              />
            </SelectTrigger>
            <SelectContent className="font-medium">
              <SelectItem value="15">15 min</SelectItem>
              <SelectItem value="30">30 min</SelectItem>
              <SelectItem value="45">45 min</SelectItem>
              <SelectItem value="60">60 min</SelectItem>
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
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="border-t border-gray-calendar-200 absolute bg-white w-full left-0 bottom-0">
        <div className="flex justify-end mx-4 my-[26px] gap-[18px]">
          <button className="font-semibold text-xs text-gray-calendar-700">
            Cancel
          </button>
          <Button className="rounded-full text-xs font-semibold">
            Save & Close
          </Button>
        </div>
      </div>
    </>
  );
};

export default EventDetails;
