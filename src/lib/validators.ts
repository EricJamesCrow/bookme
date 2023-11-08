import * as z from "zod"

// utils
import { passwordStrength } from "./utils/signup-utils";

export const LoginSchema = z.object({
    email: z.string().email("Please enter a valid email address."),
    password: z.string(),
});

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