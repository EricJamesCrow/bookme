"use client";
import { useState } from "react";

// types
import { TimeButtonProps, TimeButtonsProps } from "@/lib/types/time-buttons-types";
  
const TimeButton: React.FC<TimeButtonProps> = ({ time, isSelected, handleButtonClick, setEventTime }) => {
    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        handleButtonClick(time);
    };

    const handleNext: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        setEventTime && setEventTime(true);
    }

    return (
        <div className="w-full flex gap-1.5">
            <button onClick={handleClick} className={`transition-[width] duration-200 mb-2 ${isSelected ? "cursor-default w-1/2 text-white bg-gray-calendar-700" : "w-full text-primary border border-primary-100 hover:border-primary hover:border-2"} h-12 rounded-md font-bold`}>
                {time}
            </button>
            <button onClick={handleNext} className={`transition-width duration-200 ${isSelected ? 'w-1/2' : 'hidden'} h-12 rounded-md bg-primary text-white font-bold`}>
                Next
            </button>
        </div>
    );
};
  
const TimeButtons: React.FC<TimeButtonsProps> = ({ startHour = 8, endHour = 17, setEventTime}) => {
    const times: string[] = [];
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    
    for (let hour = startHour; hour < endHour; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            const formattedTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            times.push(formattedTime);
        }
    }

    const handleButtonClick = (time: string) => {
        setSelectedTime(time);
    };
  
    return (
      <div>
        {times.map(time => (
          <TimeButton 
            key={time} 
            time={time} 
            isSelected={time === selectedTime}
            handleButtonClick={handleButtonClick} 
            setEventTime={setEventTime}
          />
        ))}
      </div>
    );
};

export default TimeButtons;