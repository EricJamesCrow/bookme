interface TimeButtonProps {
  time: string;
  isSelected: boolean;
  handleButtonClick: (time: string) => void;
  setEventTime?: (event: boolean) => void;
}
  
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

function decimalToHoursAndMinutes(decimalHours: number) {
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);
    return { hours, minutes };
  }

interface TimeButtonsProps {
    startHour?: number;
    endHour?: number;
    duration?: number | undefined;
    setEventTime?: (event: boolean) => void;
    selectedTime: string | null;
    setSelectedTime: (time: string | null) => void;
}
  
  const TimeButtons: React.FC<TimeButtonsProps> = ({ startHour = 8, endHour = 17, duration = 30, setEventTime, selectedTime, setSelectedTime }) => {
    const times = [];
    
    let currentTime = startHour;

    const increment = duration / 60;
  
    while (currentTime < endHour) {
      const { hours, minutes } = decimalToHoursAndMinutes(currentTime);
      const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      times.push(formattedTime);
  
      currentTime += increment;
      if (currentTime > endHour) break; // Ensure we don't go past the endHour
      currentTime = parseFloat(currentTime.toFixed(2)); // Correct rounding errors
    }
  
    const handleButtonClick = (time: string) => {
      setSelectedTime(time);
    };
  
    return (
      <div>
        {times.map((time, index) => (
          <TimeButton 
            key={index} // Using index as key because time strings might not be unique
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
  