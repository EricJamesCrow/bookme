import { create } from 'zustand';

// slices
import createCalendarGeneralSlice  from './slices/calendarGeneralSlice';
import createParamsSlice from './slices/calendarParamsSlice';

// types
import iCalendarGeneralSlice from './types/iCalendarGeneralSlice';
import iCalendarParamsSlice from './types/iCalendarParamsSlice';

type StoreState = iCalendarGeneralSlice & iCalendarParamsSlice;

const useCalendarStore = create<StoreState>()((...a) => ({
    ...createCalendarGeneralSlice(...a),
    ...createParamsSlice(...a),
}));

export default useCalendarStore;