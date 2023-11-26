"use client";
import { type NextPage } from "next";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

// components
import { Button } from "@/components/ui/button"

const Home: NextPage = () =>  {
  const { data: session } = useSession();
  if(session && session.user) {
    return (
      <div className="mt-20 flex justify-center items-center gap-3">
        <p id="session-user-email">Signed in as: {session.user.email}</p>
        <Button id="sign-out" className="rounded-3xl" onClick={() => signOut()}>Sign out</Button>
      </div>
    )
  }

  return (
    <div className="mt-20 flex justify-center items-center gap-3">
      <Link href="/login">
        <Button variant="ghost" className="text-primary hover:bg-transparent hover:text-primary">Log In</Button>
      </Link>
      <Link href="/signup">
        <Button className="w-full h-[48px] rounded-3xl my-5">Get Started</Button>
      </Link>
    </div>
  );
}

export default Home;