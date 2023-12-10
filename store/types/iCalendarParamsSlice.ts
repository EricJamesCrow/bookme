interface iCalendarParamsSlice {
    day: Date | undefined;
    setDay: (day: Date | undefined) => void;
    clearDay: () => void;
    month: Date | undefined;
    setMonth: (month: Date | undefined) => void;
    clearMonth: () => void;
    selectedTime: string | null;
    setSelectedTime: (time: string | null) => void;
    clearSelectedTime: () => void;
}

export default iCalendarParamsSlice;