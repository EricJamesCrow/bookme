/** @format */

"use client";
import { type NextPage } from "next";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

// components
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const Home: NextPage = () => {
  const { data: session } = useSession();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const router = useRouter();
  // if (session?.user) {
  // router.push("/hub/event-types");
  // return (
  //   <div className="mt-20 flex justify-center items-center gap-3">
  //     <p id="session-user-email">Signed in as: {session.user.email}</p>
  //     <Button id="sign-out" className="rounded-3xl" onClick={() => signOut()}>Sign out</Button>
  //   </div>
  // )
  // }

  return (
    isClient && (
      <div className="mt-20 flex justify-center items-center gap-3">
        {!session?.user ? (
          <>
            <Link href="/login">
              <Button
                variant="ghost"
                className="text-primary hover:bg-transparent hover:text-primary"
              >
                Log In
              </Button>
            </Link>
            <Link href="/signup">
              <Button className="w-full h-[48px] rounded-3xl my-5">
                Get Started
              </Button>
            </Link>
          </>
        ) : (
          <>
            <Link href="/hub/event-types">
              <Button className="w-full h-[48px] rounded-3xl my-5">
                Go to Dashboard
              </Button>
            </Link>
            <Button
              id="sign-out"
              className="h-[48px] rounded-3xl my-5"
              onClick={() => signOut()}
            >
              Sign out
            </Button>
          </>
        )}
      </div>
    )
  );
};

export default Home;
