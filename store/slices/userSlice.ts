import { StateCreator } from "zustand";

// types
import iUserSlice from "../types/iUserSlice";

const createUserSlice: StateCreator<iUserSlice> = (set) => ({
  user: null,
  setUser: (user) => set({ user }),
});

export default createUserSlice;