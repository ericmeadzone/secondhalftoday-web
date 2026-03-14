import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must include uppercase, lowercase, and number"
    ),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const homeProjectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.enum(["bill", "maintenance", "document", "other"]),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
});

export const appointmentSchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
});

export const scamCheckSchema = z.object({
  text: z.string().min(10, "Enter at least 10 characters to check"),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type HomeProjectInput = z.infer<typeof homeProjectSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type ScamCheckInput = z.infer<typeof scamCheckSchema>;
