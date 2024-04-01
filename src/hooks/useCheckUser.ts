/** @format */

import { useRouter } from "next/navigation";

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;

export const useCheckUser = () => {
  const router = useRouter();

  const checkUser = async (email: string) => {
    const res = await fetch(USER_URL + `/exists?email=${email}`);
    const { authProvider, email: userEmail } = await res.json();
    if (authProvider) {
      if (authProvider === "GOOGLE")
        router.push(
          `${process.env.NEXTAUTH_URL}/app/login?email=${userEmail}&provider=${authProvider}`,
        );
      else
        router.push(
          `${process.env.NEXTAUTH_URL}/app/login?email=${email}&provider=${authProvider}`,
        );
    } else {
      router.push(`${process.env.NEXTAUTH_URL}/app/login?email=${email}`);
    }
  };

  return { checkUser };
};
