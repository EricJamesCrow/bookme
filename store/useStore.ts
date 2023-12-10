import { create } from 'zustand';

// slices
import createCalendarSlice  from './slices/calendarSlice';

// types
import CalendarSlice from './types/CalendarSlice';

const useStore = create<CalendarSlice>()((...a) => ({
    ...createCalendarSlice(...a),
}));

export default useStore;