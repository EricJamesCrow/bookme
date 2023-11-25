import * as z from "zod"

// utils
import { passwordStrength } from "../utils/signup-utils";

const USER_URL = `${process.env.NEXTAUTH_URL}/api/user`;

export const InitialLoginSchema = z.object({
    email: z.string().email("Please enter a valid email address.")
});

export type TInitialLoginSchema = z.infer<typeof InitialLoginSchema>

export const AppLoginSchema = z.object({
    email: z.string()
    .email("Please enter a valid email address.")
    .refine(async (email) => {
        const exists = await fetch(USER_URL+`/exists?email=${email}`);
        const { authProvider } = await exists.json();
        return authProvider !== null;
            }, 'No account exists for this email.'),
});

export type TAppLoginSchema = z.infer<typeof AppLoginSchema>

export const LoginSchema = z.object({
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(1, "Please enter your password."),
});

export const LoginPasswordSchema = z.object({
    password: z.string().min(1, "Please enter your password."),
});

export type TLoginPasswordSchema = z.infer<typeof LoginPasswordSchema>

export const InitialSignupSchema = z.object({
    email: z.string().email("Please enter a valid email address.")
    .refine(async (email) => {
        const exists = await fetch(USER_URL+`/exists?email=${email}`);
        const { authProvider } = await exists.json();
        return authProvider === null;
            }, "An account with this email already exists."),
});

export type TInitialSignupSchema = z.infer<typeof InitialSignupSchema>

export const SignupSchema = z.object({
    email: z.string()
    .email("Please enter a valid email address."),
    name: z.string().min(1, "Please enter your name."),
    password: z.string()
    .min(8, "Please enter a password with at least 8 characters.")
    .max(100, "Please enter a shorter password.")
    .refine((password) => {
        const strength = passwordStrength(password);
        return strength >= 75;
    }, "Please enter a stronger password.")
})

export type TSignupSchema = z.infer<typeof SignupSchema>