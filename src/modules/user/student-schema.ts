import { Schema, model } from "mongoose";
import { v7 as uuidv7 } from "uuid";

export interface IStudent {
  _id: Schema.Types.UUID;
  institutionId: Schema.Types.UUID; // The Tenant wall
  matriculationNumber: string; // Can be Matric No, Staff ID, or Admin ID
  fullName: string;
  email: string;
  gender: "male" | "female" | "other";
  passwordHash: string;
  role: "student" | "lecturer" | "admin";
  faculty: string;
  department: string;
  currentLevel: number; 
  admissionYear: string;
}
