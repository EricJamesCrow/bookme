/** @format */

import { type NextPage } from "next";
import SignupPage from "@/components/signup/sign-up";
import AuthLayout from "@/components/AuthLayout";

const Signup: NextPage = () => {
  return (
    <AuthLayout>
      <SignupPage />
    </AuthLayout>
  );
};

export default Signup;
