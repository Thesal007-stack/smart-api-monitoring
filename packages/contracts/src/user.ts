import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email());

/** Registration: minimum length and basic complexity (see AUTHENTICATION.md). */
const registerPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128)
  .regex(/[a-z]/, "Password must contain a lowercase letter")
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/\d/, "Password must contain a number");

export const registerInputSchema = z.object({
  email: emailSchema,
  password: registerPasswordSchema,
});

export const loginInputSchema = z.object({
  email: emailSchema,
  password: z.string().trim().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;