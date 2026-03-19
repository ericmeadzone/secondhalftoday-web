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
  starts_at: z.string().min(1, "Date and time are required"),
  location: z.string().optional(),
  notes: z.string().optional(),
});

export const medicationSchema = z.object({
  name: z.string().min(1, "Medication name is required"),
  dosage: z.string().optional(),
  frequency: z
    .enum([
      "Once daily",
      "Twice daily",
      "Three times daily",
      "Every other day",
      "Weekly",
      "As needed",
      "Other",
    ])
    .optional(),
  prescribing_doctor: z.string().optional(),
  pharmacy: z.string().optional(),
  refill_due_date: z.string().optional(),
  notes: z.string().optional(),
});

export const documentRecordSchema = z.object({
  name: z.string().min(1, "Document name is required"),
  category: z.enum([
    "legal_estate",
    "property",
    "insurance",
    "financial",
    "medical",
    "vehicle",
    "access_accounts",
    "other",
  ]),
  storage_location: z.string().min(1, "Where it is stored is required"),
  who_has_copy: z.string().optional(),
  notes: z.string().optional(),
});

export const scamCheckSchema = z.object({
  text: z.string().min(10, "Enter at least 10 characters to check"),
  sender: z.string().optional(),
  subject: z.string().optional(),
});

export const emailScamAnalysisSchema = z.object({
  body: z.string().min(1, "Email body is required"),
  subject: z.string().optional(),
  displayName: z.string().optional(),
  fromAddress: z.string().optional(),
  replyTo: z.string().optional(),
  linkTexts: z.array(z.string()).optional(),
  attachmentNames: z.array(z.string()).optional(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type HomeProjectInput = z.infer<typeof homeProjectSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type MedicationInput = z.infer<typeof medicationSchema>;
export type DocumentRecordInput = z.infer<typeof documentRecordSchema>;
export type ScamCheckInput = z.infer<typeof scamCheckSchema>;
export type EmailScamAnalysisInput = z.infer<typeof emailScamAnalysisSchema>;
