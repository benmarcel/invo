import { z } from "zod";

// Base rules for all user types
const authCredentials = z.object({
  authId: z.string(),
  password: z.string(),
  role: z.enum(["student", "lecturer"]),
});

// Extract the TypeScript types directly from the Zod schemas
export type CreateUserBody = z.infer<typeof authCredentials>;
