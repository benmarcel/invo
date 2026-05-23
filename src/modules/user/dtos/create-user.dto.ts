import { z } from "zod";

// Base rules for all user types
const baseUserBody = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters long"),
  email: z.email("Invalid email address"),
  identifierId: z.string().min(4, "Identifier (Matric/Staff ID) is required"),
  gender: z.enum(["male", "female", "other"]),
  passwordHash: z.string().min(6, "Initial password must be at least 6 characters"),
});

// Enforced shape if role is student
const studentSchema = baseUserBody.extend({
  role: z.literal("student"),
  studentProfile: z.object({
    faculty: z.string().min(2, "Faculty is required"),
    department: z.string().min(2, "Department is required"),
    currentLevel: z.number().int().min(100).max(700),
    admissionYear: z.string().regex(/^\d{4}\/\d{4}$/, "Must match format YYYY/YYYY"), // e.g., 2022/2023
  }),
});

// Enforced shape if role is lecturer
const lecturerSchema = baseUserBody.extend({
  role: z.literal("lecturer"),
  lecturerProfile: z.object({
    faculty: z.string().min(2, "Faculty is required"),
    department: z.string().min(2, "Department is required"),
    title: z.string().min(2, "Title (e.g. Dr., Prof.) is required"),
  }),
});

// Enforced shape if role is admin
const adminSchema = baseUserBody.extend({
  role: z.literal("admin"),
});

// Combined DTO Schema using a union selector
export const CreateUserDto = z.object({
  body: z.discriminatedUnion("role", [studentSchema, lecturerSchema, adminSchema]),
});

// Extract the TypeScript types directly from the Zod schemas
export type CreateUserBody = z.infer<typeof CreateUserDto>["body"];