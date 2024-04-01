/** @format */

import Image from "next/image";

// types
import { EventType } from "@/lib/types/event-type";
import { User } from "@prisma/client";
import { useShallow } from "zustand/react/shallow";
import useStore from "@store/useStore";

interface Props {
  // event: EventType;
  // user: User;
}

const AppointmentDetails: React.FC<Props> = () => {
  const { event, user } = useStore(useShallow((state) => state));
  return (
    <aside className="relative w-full xl:w-45/100 sm:min-w-[390px] xl:min-w-[320px] xl:max-w-[390px] pb-4 px-4 lg:pt-4 xl:p-8 transition-all">
      <div className="flex flex-col h-full justify-between xl:ml-1">
        <section>
          <header className="flex flex-col items-center gap-1 mt-4 xl:mt-0 xl:items-start">
            <h2 className="text-gray-calendar-500 font-semibold">
              {user?.name}
            </h2>
            <h3 className="font-bold text-2xl text-gray-calendar-800 text-center xl:text-start">
              {event?.title}
            </h3>
          </header>
          <div className="w-[80%] mx-auto lg:w-full flex flex-col items-start lg:items-center xl:items-start">
            <div className="flex flex-wrap justify-center flex-col lg:items-start lg:flex-row xl:flex-col gap-3 mt-4 xl:mt-8">
              <div className="flex gap-2">
                <Image
                  src="/clock.svg"
                  alt="Clock image"
                  width={20}
                  height={20}
                />
                <span className="text-gray-calendar-500 font-semibold">
                  {event?.duration} min
                </span>
              </div>
              {event?.locations &&
                event?.locations?.map((location, index) => (
                  <div key={index} className="flex gap-2">
                    <Image
                      src={location?.details?.src}
                      alt={`${location?.details?.name} image`}
                      width={20}
                      height={20}
                    />
                    <span className="text-gray-calendar-500 font-semibold">
                      {location?.details?.name}
                    </span>
                  </div>
                ))}
            </div>
            <p className="lg:text-center mt-4 xl:mt-8 text-gray-calendar-600 text-sm xl:text-start">
              {event?.description}
            </p>
          </div>
        </section>
      </div>
    </aside>
  );
};

export default AppointmentDetails;
