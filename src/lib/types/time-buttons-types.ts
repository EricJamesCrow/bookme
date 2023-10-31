export interface TimeButtonProps {
    time: string;
    isSelected: boolean;
    handleButtonClick: (time: string) => void;
    setEventTime?: (event: boolean) => void;
}

export interface TimeButtonsProps {
    startHour?: number;
    endHour?: number;
    setEventTime?: (event: boolean) => void;
}