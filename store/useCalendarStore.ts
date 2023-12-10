import { create } from 'zustand';

// slices
import createCalendarGeneralSlice  from './slices/calendarGeneralSlice';
import createParamsSlice from './slices/calendarParamsSlice';
import createCalendarCookiesSlice from './slices/calendarCookiesSlice';

// types
import iCalendarGeneralSlice from './types/iCalendarGeneralSlice';
import iCalendarParamsSlice from './types/iCalendarParamsSlice';
import iCalendarCookiesSlice from './types/iCalendarCookiesSlice';

type StoreState = iCalendarGeneralSlice & iCalendarParamsSlice & iCalendarCookiesSlice;

const useCalendarStore = create<StoreState>()((...a) => ({
    ...createCalendarGeneralSlice(...a),
    ...createParamsSlice(...a),
    ...createCalendarCookiesSlice(...a),
}));

export default useCalendarStore;