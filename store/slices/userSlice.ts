/** @format */

import { StateCreator } from "zustand";

// types
import iUserSlice from "../types/iUserSlice";

const createUserSlice: StateCreator<iUserSlice> = (set) => ({
  // @ts-ignore
  user: null,
  // @ts-ignore
  setUser: (user) => set({ user }),
});

export default createUserSlice;
