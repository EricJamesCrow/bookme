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

function decimalToHoursAndMinutes(decimalHours: number, is24HourFormat: boolean) {
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);
    if (is24HourFormat) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    } else {
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const twelveHour = hours % 12 || 12; // Convert 0 hours to 12 for 12AM
      return `${twelveHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    }
  }

interface TimeButtonsProps {
    startHour: number;
    endHour: number;
    duration: number;
    setEventTime?: (event: boolean) => void;
    selectedTime: string | null;
    setSelectedTime: (time: string | null) => void;
    is24HourFormat: boolean;
}
  
  const TimeButtons: React.FC<TimeButtonsProps> = ({ startHour, endHour, duration, setEventTime, selectedTime, setSelectedTime, is24HourFormat }) => {
    const times = [];
    
    let currentTime = startHour;

    const increment = duration / 60;
  
    while (currentTime < endHour) {
      const formattedTime = decimalToHoursAndMinutes(currentTime, is24HourFormat);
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
  