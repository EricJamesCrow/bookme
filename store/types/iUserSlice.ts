import { User } from "@/lib/types/user";
import { Unavailability } from "@/lib/types/unavailability";

interface iUserSlice {
  user: User | null;
  setUser: (user: User | null) => void;

}

export default iUserSlice;