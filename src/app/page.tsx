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
        <p>Signed in as: {session.user.email}</p>
        <Button onClick={() => signOut()}>Sign out</Button>
      </div>
    )
  }

  return (
    <div className="mt-20 flex justify-center items-center gap-3">
      <Link href="/login">
        <Button variant="ghost" className="text-[#2C67F6] hover:bg-transparent hover:text-[#2C67F6]">Log In</Button>
      </Link>
      <Link href="/signup">
        <Button className="w-full h-[48px] rounded-3xl my-5 bg-[#2C67F6] hover:bg-blue-500 transition duration-300">Get Started</Button>
      </Link>
    </div>
  );
}

export default Home;