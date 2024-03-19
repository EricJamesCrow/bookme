import { create } from 'zustand';

// slices
import createCalendarGeneralSlice from './slices/calendarGeneralSlice';
import createParamsSlice from './slices/calendarParamsSlice';
import createCalendarCookiesSlice from './slices/calendarCookiesSlice';
import createUserSlice from './slices/userSlice';

// types
import iCalendarGeneralSlice from './types/iCalendarGeneralSlice';
import iCalendarParamsSlice from './types/iCalendarParamsSlice';
import iCalendarCookiesSlice from './types/iCalendarCookiesSlice';
import iUserSlice from './types/iUserSlice';

type StoreState = iCalendarGeneralSlice & iCalendarParamsSlice & iCalendarCookiesSlice & iUserSlice;

const useStore = create<StoreState>()((...a) => ({
  ...createCalendarGeneralSlice(...a),
  ...createParamsSlice(...a),
  ...createCalendarCookiesSlice(...a),
  ...createUserSlice(...a)
}));

export default useStore;