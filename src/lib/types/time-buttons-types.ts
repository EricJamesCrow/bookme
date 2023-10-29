export interface TimeButtonProps {
    time: string;
    isSelected: boolean;
    handleButtonClick: (time: string) => void;
}

export interface TimeButtonsProps {
    startHour?: number;
    endHour?: number;
}