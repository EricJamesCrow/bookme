interface iCalendarParamsSlice {
    day: Date | undefined;
    setDay: (day: Date | undefined) => void;
    month: Date | undefined;
    setMonth: (month: Date) => void;
    selectedTime: string | null;
    setSelectedTime: (time: string | null) => void;
}

export default iCalendarParamsSlice;