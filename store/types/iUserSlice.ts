/** @format */

import { User, Availability } from "@prisma/client";
import { Unavailability } from "@/lib/types/unavailability";

interface iUserSlice {
  user: User & { availability: Availability[] };
  setUser: (user: User | null) => void;
}

export default iUserSlice;
